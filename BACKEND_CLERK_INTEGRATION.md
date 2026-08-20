# PubliAudit — Integración Clerk ↔ FastAPI

> Autor: equipo frontend  
> Fecha: junio 2026  
> Para: backend developer (gchiham/media-app)

---

## ¿Qué hay que hacer y por qué?

El frontend usa **Clerk** para autenticar usuarios (login, Google SSO, sesiones).
El backend actualmente tiene su propio sistema JWT con email/password.

El objetivo es que el **backend valide los tokens de Clerk** directamente,
eliminando la doble autenticación y dejando a Clerk como única fuente de verdad.

Flujo final:
1. Usuario hace login con Clerk (frontend)
2. Frontend obtiene el JWT de Clerk: `const token = await getToken()`
3. Frontend envía: `Authorization: Bearer <clerk_jwt>` al backend
4. **Backend verifica la firma del JWT con la clave pública de Clerk (JWKS)**
5. Backend busca al usuario en la tabla local `users` y devuelve la respuesta

---

## 1. Dependencias a agregar

```
pip install python-jose[cryptography]>=3.3.0 httpx>=0.27 svix>=1.0.0
```

---

## 2. Tabla `users` (nueva)

Ejecutar en la base de datos de producción:

```sql
CREATE TABLE users (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id VARCHAR(255) UNIQUE NOT NULL,  -- 'sub' del JWT de Clerk (ej: "user_2abc123")
  email         VARCHAR(255) UNIQUE NOT NULL,
  full_name     VARCHAR(255),
  avatar_url    TEXT,
  role          VARCHAR(50)  NOT NULL DEFAULT 'viewer',  -- 'admin' | 'viewer'
  tenant_id     UUID         REFERENCES tenants(id) ON DELETE SET NULL,
  active        BOOLEAN      NOT NULL DEFAULT true,
  last_login    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_users_clerk_id ON users(clerk_user_id);
CREATE INDEX        idx_users_tenant   ON users(tenant_id);
CREATE INDEX        idx_users_email    ON users(email);
```

---

## 3. Módulo de verificación Clerk (`auth/clerk.py`)

Crear el archivo `auth/clerk.py` con este contenido exacto:

```python
"""
Verificación de JWT de Clerk para FastAPI.
Clerk firma los tokens con RS256. Las claves públicas están disponibles en el JWKS endpoint.
"""
import os
import httpx
from jose import jwt, JWTError
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from db import get_db        # ajustar al path real de tu DB session
from models import User      # ajustar al path real de tu User model

# ── Configuración ──────────────────────────────────────────────────────────
CLERK_ISSUER   = "https://regular-gobbler-51.clerk.accounts.dev"
CLERK_JWKS_URL = f"{CLERK_ISSUER}/.well-known/jwks.json"

security = HTTPBearer()

# Cache en memoria de las claves públicas (se invalida reiniciando el proceso)
_jwks_cache: dict[str, dict] = {}


async def _get_jwks() -> dict[str, dict]:
    """Obtiene y cachea las claves públicas JWKS de Clerk."""
    if not _jwks_cache:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.get(CLERK_JWKS_URL)
            resp.raise_for_status()
            for key in resp.json().get("keys", []):
                _jwks_cache[key["kid"]] = key
    return _jwks_cache


async def verify_clerk_token(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    Dependencia FastAPI que:
    1. Verifica la firma del JWT de Clerk con RS256
    2. Busca o crea el usuario en la tabla local
    3. Retorna el objeto User para usar en la ruta

    Uso:
        @router.get("/api/campaigns")
        async def list_campaigns(user: User = Depends(verify_clerk_token)):
            ...
    """
    token = credentials.credentials

    # 1. Verificar firma
    try:
        header  = jwt.get_unverified_header(token)
        keys    = await _get_jwks()
        pub_key = keys.get(header.get("kid"))
        if not pub_key:
            raise HTTPException(status_code=401, detail="Clave pública no encontrada (kid no coincide)")

        payload = jwt.decode(
            token,
            pub_key,
            algorithms=["RS256"],
            issuer=CLERK_ISSUER,
            options={"verify_aud": False},   # Clerk no usa 'aud' estándar
        )
    except JWTError as e:
        raise HTTPException(status_code=401, detail=f"Token inválido: {str(e)}")

    # 2. Buscar o crear usuario local (lazy sync)
    clerk_user_id = payload.get("sub")
    if not clerk_user_id:
        raise HTTPException(status_code=401, detail="Token sin 'sub'")

    user = await db.scalar(
        select(User).where(User.clerk_user_id == clerk_user_id)
    )

    if user is None:
        # Primera vez — crear desde claims del JWT
        meta      = payload.get("public_metadata", {})
        email     = payload.get("email", "")
        user = User(
            clerk_user_id = clerk_user_id,
            email         = email,
            role          = meta.get("role", "viewer"),
            tenant_id     = meta.get("tenant_id"),
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)

    if not user.active:
        raise HTTPException(status_code=403, detail="Cuenta desactivada")

    # 3. Actualizar last_login
    user.last_login = datetime.utcnow()
    await db.commit()

    return user


async def require_admin(user: User = Depends(verify_clerk_token)) -> User:
    """Solo permite usuarios con role='admin'."""
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Se requiere rol admin")
    return user
```

---

## 4. Webhook para sincronización de usuarios (`routes/webhooks.py`)

Cuando se crea/actualiza/elimina un usuario en el dashboard de Clerk,
Clerk envía un webhook para mantener la tabla `users` sincronizada.

```python
import os
from fastapi import APIRouter, Request, HTTPException
from svix.webhooks import Webhook, WebhookVerificationError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import Depends

from db import get_db
from models import User

router = APIRouter()

CLERK_WEBHOOK_SECRET = os.environ["CLERK_WEBHOOK_SECRET"]   # empieza con "whsec_..."


@router.post("/api/webhooks/clerk", include_in_schema=False, tags=["internal"])
async def clerk_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    """
    Recibe eventos de Clerk y sincroniza la tabla users.
    Configurar en: Clerk Dashboard → Webhooks → Add endpoint
    Events: user.created, user.updated, user.deleted
    """
    payload = await request.body()
    headers = dict(request.headers)

    # Verificar firma de Svix (Clerk usa Svix para webhooks)
    try:
        wh    = Webhook(CLERK_WEBHOOK_SECRET)
        event = wh.verify(payload, headers)
    except WebhookVerificationError:
        raise HTTPException(status_code=400, detail="Firma de webhook inválida")

    evt_type = event["type"]
    data     = event["data"]

    if evt_type == "user.created":
        meta   = data.get("public_metadata", {})
        emails = data.get("email_addresses", [])
        email  = emails[0]["email_address"] if emails else ""
        fname  = data.get("first_name") or ""
        lname  = data.get("last_name") or ""
        user   = User(
            clerk_user_id = data["id"],
            email         = email,
            full_name     = f"{fname} {lname}".strip() or None,
            avatar_url    = data.get("image_url"),
            role          = meta.get("role", "viewer"),
            tenant_id     = meta.get("tenant_id"),
        )
        db.add(user)

    elif evt_type == "user.updated":
        user = await db.scalar(
            select(User).where(User.clerk_user_id == data["id"])
        )
        if user:
            meta  = data.get("public_metadata", {})
            emails = data.get("email_addresses", [])
            if emails:
                user.email = emails[0]["email_address"]
            fname = data.get("first_name") or ""
            lname = data.get("last_name") or ""
            user.full_name  = f"{fname} {lname}".strip() or user.full_name
            user.avatar_url = data.get("image_url", user.avatar_url)
            user.role       = meta.get("role", user.role)
            user.tenant_id  = meta.get("tenant_id", user.tenant_id)

    elif evt_type == "user.deleted":
        user = await db.scalar(
            select(User).where(User.clerk_user_id == data["id"])
        )
        if user:
            user.active = False   # Soft delete — no borrar historial

    await db.commit()
    return {"ok": True}
```

---

## 5. Actualizar las rutas existentes

Reemplazar la dependencia de auth en **todas las rutas protegidas**:

```python
# ANTES
from auth.jwt import get_current_user   # o como se llame hoy
...
async def my_endpoint(user = Depends(get_current_user)):

# DESPUÉS
from auth.clerk import verify_clerk_token, require_admin
...
async def my_endpoint(user: User = Depends(verify_clerk_token)):
```

Para rutas solo-admin:
```python
async def admin_endpoint(user: User = Depends(require_admin)):
```

---

## 6. Endpoint `GET /api/auth/me`

El frontend llama este endpoint para obtener el perfil del usuario.
Asegurarse de que retorna estos campos:

```python
@router.get("/api/auth/me")
async def get_me(user: User = Depends(verify_clerk_token)):
    return {
        "id":          str(user.id),
        "email":       user.email,
        "role":        user.role,
        "last_login":  user.last_login.isoformat() if user.last_login else None,
        "client_name": user.tenant.name if user.tenant else "",
        "client_slug": user.tenant.slug if user.tenant else "",
        "tier":        user.tenant.plan.name if user.tenant and user.tenant.plan else "free",
    }
```

---

## 7. Variables de entorno necesarias

Agregar al `.env` del backend:

```env
# Clerk
CLERK_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
# (El issuer y JWKS URL están hardcodeados en auth/clerk.py — son públicos)
```

---

## 8. Configuración en Clerk Dashboard

El backend developer **no necesita acceso al Clerk Dashboard** — estos pasos los hace el admin del frontend (Juan).

Para referencia, lo que hay que configurar:

1. **Webhook** → Clerk Dashboard → Webhooks → Add endpoint  
   - URL: `http://api.publiaudit.com/api/webhooks/clerk`
   - Events: user.created, user.updated, user.deleted
   - Copiar el Signing Secret → `CLERK_WEBHOOK_SECRET`

2. **Metadata de usuarios existentes** → Por cada usuario:  
   Clerk Dashboard → Users → [usuario] → Metadata (public):
   ```json
   {
     "role": "admin",
     "tenant_id": "uuid-del-tenant-en-la-db"
   }
   ```

---

## 9. Verificar que funciona

Con el backend corriendo, probar:

```bash
# 1. Obtener token de Clerk desde el browser (Network tab → cualquier request al backend)
# 2. Llamar al endpoint de prueba:
curl -H "Authorization: Bearer <clerk_jwt>" http://api.publiaudit.com/api/auth/me

# Respuesta esperada:
# { "id": "...", "email": "...", "role": "admin", "client_name": "..." }
```

---

## 10. ¿Qué pasa con `POST /api/auth/login`?

Una vez que el backend valida tokens de Clerk, este endpoint **ya no es necesario** para el frontend.
Se puede dejar activo temporalmente para compatibilidad o desactivarlo.

El frontend **NO** llama a `/api/auth/login` en la nueva arquitectura.

---

## Resumen de archivos a crear/modificar

| Acción | Archivo |
|--------|---------|
| Crear | `auth/clerk.py` |
| Crear | `routes/webhooks.py` |
| Migración | Nueva tabla `users` en la DB |
| Modificar | Todas las rutas: reemplazar dependencia de auth |
| Modificar | `GET /api/auth/me` para retornar campos del tenant |
| Agregar env | `CLERK_WEBHOOK_SECRET=whsec_...` |
| pip install | `python-jose[cryptography] httpx svix` |

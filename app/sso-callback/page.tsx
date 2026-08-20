/**
 * Clerk OAuth Callback Page
 *
 * Clerk redirige aquí después de que Google (u otro proveedor OAuth)
 * completa el flujo. AuthenticateWithRedirectCallback procesa los tokens
 * y redirige al usuario a /dashboard.
 *
 * Requiere: ruta pública en middleware.ts (/sso-callback/* ✓ ya configurado)
 * Parámetros Clerk v7: signInForceRedirectUrl / signUpForceRedirectUrl
 */
import { AuthenticateWithRedirectCallback } from '@clerk/nextjs'

export default function SSOCallbackPage() {
  return (
    <div style={{
      minHeight: '100vh', background: '#0B0D10',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <AuthenticateWithRedirectCallback
        signInForceRedirectUrl="/dashboard"
        signUpForceRedirectUrl="/dashboard"
      />
    </div>
  )
}

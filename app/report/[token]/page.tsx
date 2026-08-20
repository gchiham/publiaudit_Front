import { redirect } from 'next/navigation'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://api.publiaudit.com'

/**
 * El Evidence Portal público real vive en el backend (portal.html, servido en
 * /report/{token} por FastAPI) — tiene paginación, visor de evidencia, clips
 * y descarga de PDF. Esta ruta existió como placeholder mientras esa API no
 * estaba lista; ahora solo redirige, para no romper links/QRs ya compartidos
 * que apunten al dominio del frontend.
 */
export default async function PublicReportRedirect({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  redirect(`${API_BASE}/report/${token}`)
}

/* ─────────────────────────────────────────────────────────────────────────
   Funciones de mutación (POST / PATCH / DELETE)
   Se usan en event handlers de componentes cliente.
   ───────────────────────────────────────────────────────────────────────── */
import { createApiClient } from '@/lib/api-client'
import type {
  Campaign, CreateCampaignInput, UpdateCampaignInput,
  Client, CreateClientInput,
  Ad, CreateAdInput,
  CreateReportInput, CreateReportOutput,
  ClipResponse,
} from '@/lib/api/types'

type GetToken = () => Promise<string | null>

async function client(getToken: GetToken) {
  const token = await getToken()
  if (!token) throw new Error('[API] Sin sesión activa')
  return createApiClient(token)
}

// ── Campaigns ─────────────────────────────────────────────────────────────

export async function createCampaign(input: CreateCampaignInput, getToken: GetToken): Promise<Campaign> {
  const api = await client(getToken)
  const { data } = await api.post<Campaign>('/api/campaigns', input)
  return data
}

export async function updateCampaign(id: string, input: UpdateCampaignInput, getToken: GetToken): Promise<Campaign> {
  const api = await client(getToken)
  const { data } = await api.patch<Campaign>(`/api/campaigns/${id}`, input)
  return data
}

export async function deleteCampaign(id: string, getToken: GetToken): Promise<void> {
  const api = await client(getToken)
  await api.delete(`/api/campaigns/${id}`)
}

// ── Ads ───────────────────────────────────────────────────────────────────

export async function createAd(campaignId: string, input: CreateAdInput, getToken: GetToken): Promise<Ad> {
  const api = await client(getToken)
  const { data } = await api.post<Ad>(`/api/campaigns/${campaignId}/ads`, input)
  return data
}

export async function updateAd(
  campaignId: string, adId: string,
  input: Partial<CreateAdInput & { status: 'active' | 'paused' }>,
  getToken: GetToken,
): Promise<Ad> {
  const api = await client(getToken)
  const { data } = await api.patch<Ad>(`/api/campaigns/${campaignId}/ads/${adId}`, input)
  return data
}

export async function deleteAd(campaignId: string, adId: string, getToken: GetToken): Promise<void> {
  const api = await client(getToken)
  await api.delete(`/api/campaigns/${campaignId}/ads/${adId}`)
}

// ── Clients ───────────────────────────────────────────────────────────────

export async function createClient(input: CreateClientInput, getToken: GetToken): Promise<Client> {
  const api = await client(getToken)
  const { data } = await api.post<Client>('/api/clients', input)
  return data
}

export async function updateClient(
  id: string,
  input: Partial<CreateClientInput & { active: boolean }>,
  getToken: GetToken,
): Promise<Client> {
  const api = await client(getToken)
  const { data } = await api.patch<Client>(`/api/clients/${id}`, input)
  return data
}

// ── Reports ───────────────────────────────────────────────────────────────

export async function createReport(input: CreateReportInput, getToken: GetToken): Promise<CreateReportOutput> {
  const api = await client(getToken)
  const { data } = await api.post<CreateReportOutput>('/api/reports', input)
  return data
}

export async function toggleReport(token: string, isActive: boolean, getToken: GetToken): Promise<void> {
  const api = await client(getToken)
  await api.patch(`/api/reports/${token}`, { is_active: isActive })
}

export async function deleteReport(token: string, getToken: GetToken): Promise<void> {
  const api = await client(getToken)
  await api.delete(`/api/reports/${token}`)
}

// ── Detections ────────────────────────────────────────────────────────────

/**
 * Obtiene la URL pre-firmada S3 para reproducir el clip de una detección.
 * ⚠️ La URL expira en 5 minutos — llamar solo cuando el usuario haga click.
 */
export async function getClipUrl(detectionId: number, getToken: GetToken): Promise<string> {
  const api = await client(getToken)
  const { data } = await api.get<ClipResponse>(`/api/detections/${detectionId}/clip`)
  return data.clip_url
}

// ── Media Sources ─────────────────────────────────────────────────────────

export async function assignCampaignSources(
  campaignId: string,
  mediaSourceIds: string[],
  getToken: GetToken,
): Promise<{ ok: boolean; assigned: number }> {
  const api = await client(getToken)
  const { data } = await api.put(`/api/campaigns/${campaignId}/media-sources`, {
    media_source_ids: mediaSourceIds,
  })
  return data
}

// ── Auth ──────────────────────────────────────────────────────────────────

export async function changePassword(
  currentPassword: string,
  newPassword: string,
  getToken: GetToken,
): Promise<void> {
  const api = await client(getToken)
  await api.post('/api/auth/change-password', {
    current_password: currentPassword,
    new_password:     newPassword,
  })
}

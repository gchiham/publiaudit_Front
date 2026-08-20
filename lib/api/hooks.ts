'use client'
/* ─────────────────────────────────────────────────────────────────────────
   SWR hooks tipados — uno por módulo del backend API
   Todos requieren que el usuario esté autenticado con Clerk.
   ───────────────────────────────────────────────────────────────────────── */
import useSWR, { type SWRConfiguration } from 'swr'
import { useAuth } from '@clerk/nextjs'
import { makeSwrFetcher } from '@/lib/api-client'
import type {
  Me, KpisResponse, AiringByMedium,
  Client, Campaign, Ad,
  DetectionPage, DetectionParams,
  MediaSource, TimelineResponse, TimelineParams,
  Report, TenantPlan,
} from '@/lib/api/types'

// ── Hook base interno ─────────────────────────────────────────────────────

/**
 * Devuelve un SWR key + fetcher ligado al token de Clerk actual.
 * getToken() renueva el token automáticamente si está próximo a expirar.
 */
function useApiFetcher() {
  const { getToken } = useAuth()
  return async <T>(url: string): Promise<T> => {
    const token = await getToken()
    if (!token) throw new Error('[API] Sin sesión activa')
    return makeSwrFetcher(token)<T>(url)
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────

/** Convierte un objeto de params a query string, omitiendo undefined/null */
function toQs(params: Record<string, string | number | boolean | undefined | null>): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) p.set(k, String(v))
  }
  const s = p.toString()
  return s ? `?${s}` : ''
}

// ── Auth ──────────────────────────────────────────────────────────────────

/** Perfil del usuario actual + datos del tenant */
export function useMe(config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<Me>('/api/auth/me', fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60_000,
    ...config,
  })
}

// ── Dashboard ─────────────────────────────────────────────────────────────

/** KPIs principales + serie de airings + último análisis */
export function useKpis(config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<KpisResponse>('/api/dashboard/kpis', fetcher, {
    refreshInterval: 60_000,   // revalida cada minuto
    revalidateOnFocus: true,
    ...config,
  })
}

/** Emisiones por señal/medio (para gráfica de mix) */
export function useAiringsByMedium(days = 30, config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<AiringByMedium[]>(
    `/api/dashboard/airings-by-medium?days=${days}`,
    fetcher,
    { revalidateOnFocus: false, ...config },
  )
}

// ── Clients ───────────────────────────────────────────────────────────────

export function useClients(params?: { active?: boolean }, config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  const url = `/api/clients${toQs({ active: params?.active })}`
  return useSWR<Client[]>(url, fetcher, { revalidateOnFocus: false, ...config })
}

export function useClient(id: string | null, config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<Client>(id ? `/api/clients/${id}` : null, fetcher, config)
}

// ── Campaigns ─────────────────────────────────────────────────────────────

export function useCampaigns(
  params?: { status?: string; client_id?: string },
  config?: SWRConfiguration,
) {
  const fetcher = useApiFetcher()
  const url = `/api/campaigns${toQs(params ?? {})}`
  return useSWR<Campaign[]>(url, fetcher, { revalidateOnFocus: false, ...config })
}

export function useCampaign(id: string | null, config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<Campaign>(id ? `/api/campaigns/${id}` : null, fetcher, config)
}

export function useCampaignAds(campaignId: string | null, config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<Ad[]>(
    campaignId ? `/api/campaigns/${campaignId}/ads` : null,
    fetcher,
    { revalidateOnFocus: false, ...config },
  )
}

// ── Detections ────────────────────────────────────────────────────────────

/**
 * Lista paginada de detecciones con filtros opcionales.
 * El key de SWR incluye todos los params para que cambie al filtrar.
 */
export function useDetections(params: DetectionParams = {}, config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  const url = `/api/detections${toQs(params as Record<string, string | number | undefined | null>)}`
  return useSWR<DetectionPage>(url, fetcher, {
    revalidateOnFocus: false,
    keepPreviousData: true,  // no flash al paginar
    ...config,
  })
}

// ── Media Sources ─────────────────────────────────────────────────────────

/** Señales activas asignadas al tenant */
export function useMediaSources(config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<MediaSource[]>('/api/media-sources', fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 120_000,
    ...config,
  })
}

/** Señales asignadas a una campaña específica */
export function useCampaignSources(campaignId: string | null, config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<MediaSource[]>(
    campaignId ? `/api/campaigns/${campaignId}/media-sources` : null,
    fetcher,
    { revalidateOnFocus: false, ...config },
  )
}

// ── Timeline ──────────────────────────────────────────────────────────────

/**
 * Vista Gantt por señal × hora.
 * Solo fetches cuando se proporciona campaign_id.
 */
export function useTimeline(params: TimelineParams, config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  const { campaign_id, date_from, date_to } = params
  const url = `/api/timeline${toQs({ campaign_id, date_from, date_to })}`
  return useSWR<TimelineResponse>(url, fetcher, {
    revalidateOnFocus: false,
    ...config,
  })
}

// ── Reports ───────────────────────────────────────────────────────────────

/** Links de evidencia pública del tenant */
export function useReports(config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<Report[]>('/api/reports', fetcher, { revalidateOnFocus: false, ...config })
}

// ── Plan ──────────────────────────────────────────────────────────────────

/** Plan y límites del tenant */
export function usePlan(config?: SWRConfiguration) {
  const fetcher = useApiFetcher()
  return useSWR<TenantPlan>('/api/plan', fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 300_000,
    ...config,
  })
}

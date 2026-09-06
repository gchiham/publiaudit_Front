/* ─────────────────────────────────────────────────────────────────────────
   PubliAudit — Tipos TypeScript del Backend API
   Base URL: http://api.publiaudit.com
   Docs:     http://api.publiaudit.com/api/docs
   ───────────────────────────────────────────────────────────────────────── */

// ── Auth ──────────────────────────────────────────────────────────────────

export interface Me {
  id:          string
  email:       string
  role:        'admin' | 'viewer'
  last_login:  string | null
  client_name: string
  client_slug: string
  tier:        string
}

export interface ChangePasswordInput {
  current_password: string
  new_password:     string
}

// ── Dashboard ─────────────────────────────────────────────────────────────

export interface UltimoAnalisis {
  status:           'completed' | 'running' | 'failed'
  files_done:       number
  total_files:      number
  total_detections: number
  t2_started:       string
  cost_usd:         number
}

export interface KpisResponse {
  total_airings:    number
  medios_activos:   number
  dias_con_datos:   number
  score_promedio:   number
  muy_alta:         number
  alta:             number
  moderada:         number
  baja:             number
  serie_7d:         Array<{ fecha: string; airings: number }>
  ultimo_analisis:  UltimoAnalisis
  campanas_activas: number
}

export interface AiringByMedium {
  medio:       string   // slug: "xy_hrn", "hch_tv", etc.
  stream_name: string
  media_type:  MediaSourceType | null
  airings:     number
  score_prom:  number
}

// ── Clients (Anunciantes) ─────────────────────────────────────────────────

export interface Client {
  id:              string
  name:            string
  industry:        string | null
  country:         string
  logo_url:        string | null
  active:          boolean
  created_at:      string
  total_campaigns: number
  total_airings?:  number  // solo en GET /api/clients/{id}
}

export interface CreateClientInput {
  name:      string
  industry?: string
  country:   string
  logo_url?: string | null
}

// ── Campaigns ─────────────────────────────────────────────────────────────

export type CampaignStatus = 'active' | 'paused' | 'archived'
export type CampaignType   = 'scheduled' | 'ongoing'

export interface Campaign {
  id:             string
  name:           string
  description:    string | null
  status:         CampaignStatus
  campaign_type:  CampaignType
  start_date:     string | null   // YYYY-MM-DD
  end_date:       string | null
  budget_usd:     number | null
  created_at:     string
  client_id:      string
  client_name:    string
  total_ads:      number
  total_airings:  number
  score_promedio?: number  // solo en GET /api/campaigns/{id}
}

export interface CreateCampaignInput {
  client_id:      string
  name:           string
  description?:   string
  campaign_type:  CampaignType
  start_date?:    string
  end_date?:      string | null  // requerido si scheduled, null si ongoing
  budget_usd?:    number
}

export interface UpdateCampaignInput {
  client_id?:     string
  name?:          string
  description?:   string
  status?:        CampaignStatus
  campaign_type?: CampaignType
  start_date?:    string
  end_date?:      string | null
  budget_usd?:    number
}

// ── Ads (Anuncios) ────────────────────────────────────────────────────────

export interface Ad {
  id:               string
  name:             string
  description:      string | null
  status:           'active' | 'paused'
  duration_seconds: number
  match_min:        number | null   // umbral 0.0–1.0, null = default sistema
  clip_pad_seconds: number          // default 5, max 20
  total_airings:    number
  ultimo_airing:    string | null   // ISO datetime
}

export interface CreateAdInput {
  name:              string
  description?:      string
  duration_seconds:  number
  match_min?:        number
  clip_pad_seconds?: number
}

// ── Detections ────────────────────────────────────────────────────────────

export type ConfidenceLevel = 'very_high' | 'high' | 'medium' | 'low'

export interface Detection {
  id:               number
  stream_id:        string          // slug de la señal (ej. "xy_hrn")
  ad_name:          string
  campaign_name:    string
  air_time_hn:      string          // ISO con offset -06:00 (Honduras)
  stream_name:      string          // nombre real de la señal (viene del backend)
  media_type:       MediaSourceType | null   // 'radio' | 'tv' — del backend, no adivinado
  ts_label:         string
  score:            number          // 0–100
  confidence_level: ConfidenceLevel
  clip_s3_key:      string | null
  algorithm:        string
  created_at:       string
}

export interface DetectionPage {
  total:   number
  page:    number
  pages:   number
  results: Detection[]
}

export interface DetectionParams {
  campaign_id?:  string
  ad_id?:        string
  stream_id?:    string
  confidence?:   ConfidenceLevel
  date_from?:    string            // YYYY-MM-DD
  date_to?:      string
  page?:         number
  page_size?:    number            // max 200
  q?:            string            // full-text search
}

export interface ClipResponse {
  clip_url:   string   // URL S3 pre-firmada, válida 5 min
  expires_in: number   // 300 segundos
}

// ── Media Sources (Señales) ───────────────────────────────────────────────

export type MediaSourceType = 'radio' | 'tv'
export type HealthStatus    = 'healthy' | 'degraded' | 'offline'

export interface MediaSource {
  id:                string
  slug:              string
  name:              string
  media_type:        MediaSourceType
  country:           string
  frequency_channel: string | null
  description:       string | null
  logo_url:          string | null
  health_status:     HealthStatus
  lifecycle_status:  'active' | 'discontinued'
  assigned_at:       string
  total_detecciones: number
}

export interface MediaSourceRequest {
  signal_name:        string
  media_type:         MediaSourceType
  country:            string
  city:               string
  frequency_channel?: string
  stream_url_hint?:   string
  notes?:             string
}

// ── Campaign Media Sources ────────────────────────────────────────────────

export interface CampaignMediaSource extends MediaSource {
  detecciones_en_campana: number
}

// ── Timeline ──────────────────────────────────────────────────────────────

export interface TimelineAiring {
  ad_name:     string
  air_time:    string
  score:       number
  confidence:  ConfidenceLevel
}

export interface TimelineMedio {
  stream_id:   string
  stream_name: string
  media_type:  MediaSourceType | null
  airings:     TimelineAiring[]
}

export interface TimelineResponse {
  medios:        TimelineMedio[]
  total_airings: number
}

export interface TimelineParams {
  campaign_id?: string
  date_from?:   string   // YYYY-MM-DD
  date_to?:     string
}

// ── Reports (Links de evidencia pública) ─────────────────────────────────

export type ReportVisibility = 'public' | 'private'

export interface ReportConfig {
  metrics:  string[]
  branding: Record<string, unknown>
}

/** Fila de GET /api/reports — ver routers/reports.py:list_report_links */
export interface Report {
  id:                string
  token:             string
  url:               string
  title:             string
  campaign_ids:      string[]
  ad_ids:            string[]
  campaign_count:    number
  campaign_name:     string | null   // solo si hay una campaña / back-compat
  ad_name:           string | null
  client_id:         string | null
  client_name:       string | null
  client_logo:       string | null
  date_from:         string | null
  date_to:           string | null
  expires_at:        string | null
  is_active:         boolean
  visibility:        ReportVisibility
  config:            ReportConfig
  access_count:      number
  last_accessed_at:  string | null
  created_at:        string
}

/** Body de POST /api/reports — ver CreateReportLinkRequest en routers/reports_common.py */
export interface CreateReportInput {
  title:             string
  campaign_ids:      string[]
  ad_ids?:           string[]
  client_id?:        string
  date_from?:        string
  date_to?:          string
  expires_in_days?:  number | null
  visibility?:       ReportVisibility
}

/** Respuesta de POST /api/reports — distinta de Report: trae ref/qr_base64, no la lista de campos de la fila */
export interface CreateReportOutput {
  id:         string
  token:      string
  ref:        string   // folio legible, ej. PA-2026-XXXXXX
  url:        string
  visibility: ReportVisibility
  config:     ReportConfig
  qr_base64:  string
  created_at: string
}

// ── Plan del Tenant ───────────────────────────────────────────────────────

export interface TenantPlan {
  id:                   string
  name:                 string
  display_name:         string
  max_streams:          number
  price_monthly:        number
  streams_activos:      number
  streams_disponibles:  number
  ilimitado:            boolean
}

// ── Señales HN — SOLO RESPALDO ────────────────────────────────────────────
// La fuente de verdad es la tabla media_sources del backend, que ahora viaja en
// cada respuesta como stream_name / media_type. Esta constante quedó como red de
// seguridad para respuestas viejas o cacheadas; usá stationName()/stationType(),
// nunca la indexes directo. Si agregás una señal nueva, NO hace falta tocarla.

export const HN_STATIONS: Record<string, { name: string; type: MediaSourceType }> = {
  xy_hrn:          { name: 'HRN',                  type: 'radio' },
  xy_tgu:          { name: 'XY TGU',               type: 'radio' },
  xy_sps:          { name: 'XY SPS',               type: 'radio' },
  radio_satelite:  { name: 'Radio Satélite',       type: 'radio' },
  fm_941:          { name: '94.1 FM',              type: 'radio' },
  suave_fm_teg:    { name: 'Suave FM Tegucigalpa', type: 'radio' },
  radio_america:   { name: 'Radio América',        type: 'radio' },
  radio_globo:     { name: 'Radio Globo',          type: 'radio' },
  radio_el_patio:  { name: 'Radio El Patio',       type: 'radio' },
  radio_choluteca: { name: 'Radio Choluteca',      type: 'radio' },
  hch_radio:       { name: 'HCH Radio',            type: 'radio' },
  super_100:       { name: 'Super 100',            type: 'radio' },
  radio_valle:     { name: 'Radio Valle',          type: 'radio' },
  galaxia_21:      { name: 'Galaxia 21',           type: 'radio' },
  congolon:        { name: 'Radio Congolón',       type: 'radio' },
  hch_tv:          { name: 'HCH TV',               type: 'tv'    },
  teleceiba:       { name: 'TeleCeiba',            type: 'tv'    },
  canal_11:        { name: 'Canal 11',             type: 'tv'    },
  canal_10:        { name: 'Canal 10',             type: 'tv'    },
  canal_6:         { name: 'Canal 6',              type: 'tv'    },
  canal_5:         { name: 'Canal 5',              type: 'tv'    },
  telecadena:      { name: 'Telecadena 7/4',       type: 'tv'    },
  tnh:             { name: 'TNH',                  type: 'tv'    },
  tsi:             { name: 'TSI',                  type: 'tv'    },
}

/** Nombre de la señal: manda el backend; el catálogo local es respaldo. */
export function stationName(streamId: string, apiName?: string | null): string {
  return apiName || HN_STATIONS[streamId]?.name || streamId
}

/** Tipo de la señal: manda el backend; el catálogo local es respaldo. */
export function stationType(streamId: string, apiType?: MediaSourceType | null): MediaSourceType {
  return apiType || HN_STATIONS[streamId]?.type || 'radio'
}

// ── Helpers de mapeo ──────────────────────────────────────────────────────

/** confidence_level → etiqueta + tono para Badge */
export const CONFIDENCE_MAP: Record<ConfidenceLevel, { label: string; tone: 'success' | 'info' | 'warning' | 'neutral' }> = {
  very_high: { label: 'Confirmada',   tone: 'success'  },
  high:      { label: 'Confirmada',   tone: 'success'  },
  medium:    { label: 'Parcial',      tone: 'warning'  },
  low:       { label: 'En revisión',  tone: 'neutral'  },
}

/** score (0–100) → confidence_level  */
export function scoreToConfidence(score: number): ConfidenceLevel {
  if (score >= 90) return 'very_high'
  if (score >= 75) return 'high'
  if (score >= 60) return 'medium'
  return 'low'
}

/** "2026-06-17T08:15:00-06:00" → { time: "08:15", date: "17 Jun" } */
export function parseAirTime(iso: string): { time: string; date: string } {
  const d = new Date(iso)
  // Usar la hora del string directamente (ya viene en HN -06:00)
  const match = iso.match(/T(\d{2}:\d{2})/)
  const time = match?.[1] ?? d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
  const date = d.toLocaleDateString('es', { day: '2-digit', month: 'short', timeZone: 'America/Tegucigalpa' })
  return { time, date }
}

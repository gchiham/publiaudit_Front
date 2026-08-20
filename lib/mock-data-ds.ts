/* ─── PubliAudit DS Mock Data ─────────────────────────────────────
   Used by all dashboard pages while backend integration is pending.
   Based on the PubliAudit Design System data spec.
   ─────────────────────────────────────────────────────────────── */

export type MediaType = 'radio' | 'tv' | 'streaming' | 'podcast' | 'news' | 'social'
export type DetStatus = 'confirmed' | 'partial' | 'review'
export type CampStatus = 'active' | 'scheduled' | 'paused' | 'ended' | 'draft'

export interface Detection {
  id: string
  time: string
  date: string
  ad: string
  campaign: string
  media: MediaType
  source: string
  city: string
  match: number
  duration: string
  status: DetStatus
}

export interface Campaign {
  name: string
  client: string
  media: MediaType[]
  airings: number
  target: number
  coverage: number
  status: CampStatus
  period: string
}

export interface Report {
  name: string
  type: 'airing' | 'coverage' | 'share' | 'exec'
  client: string
  schedule: string
  scheduleEs: string
  lastRun: string
  recipients: number
}

const ADS = [
  { name: 'Verano 2026 · 30s',  campaign: 'Verano 2026',  media: 'radio'     as MediaType },
  { name: 'Banca Digital · 20s', campaign: 'Banca Digital', media: 'tv'        as MediaType },
  { name: 'Ruta Segura · 15s',  campaign: 'Ruta Segura',  media: 'radio'     as MediaType },
  { name: 'EcoAgua · 30s',      campaign: 'EcoAgua',      media: 'streaming' as MediaType },
  { name: 'Elige Bien · 40s',   campaign: 'Elige Bien',   media: 'radio'     as MediaType },
  { name: 'FinTech Pro · 25s',  campaign: 'FinTech Pro',  media: 'podcast'   as MediaType },
  { name: 'Salud Total · 30s',  campaign: 'Salud Total',  media: 'tv'        as MediaType },
]
const SOURCES = ['Los 40 · 104.3', 'W Radio · 96.9', 'Canal 5', 'Televisa Dep.', 'Spotify · Pod', 'Exa FM · 104.9', 'TUDN', 'Caracol Radio']
const CITIES  = ['CDMX', 'Guadalajara', 'Monterrey', 'Puebla', 'Bogotá', 'Medellín', 'Lima', 'Santiago']

function mkDet(i: number): Detection {
  const ad = ADS[i % ADS.length]
  const statuses: DetStatus[] = ['confirmed','confirmed','confirmed','confirmed','partial','review']
  const st = statuses[i % statuses.length]
  const hh = String(7 + (i % 12)).padStart(2, '0')
  const mm = String((i * 13) % 60).padStart(2, '0')
  const match = st === 'partial' ? 78 + (i % 12) : st === 'review' ? 84 + (i % 6) : 94 + (i % 6)
  const dur = ad.name.match(/(d+)s/)?.[1] ?? '30'
  return {
    id: 'DET-2026-' + String(4471 + i).padStart(5, '0'),
    time: `${hh}:${mm}`,
    date: '09 Jun',
    ad: ad.name,
    campaign: ad.campaign,
    media: ad.media,
    source: SOURCES[i % SOURCES.length],
    city: CITIES[i % CITIES.length],
    match,
    duration: `00:00:${String(dur).padStart(2, '0')}`,
    status: st,
  }
}

export const MOCK_DETECTIONS: Detection[] = Array.from({ length: 18 }, (_, i) => mkDet(i))

export const MOCK_CAMPAIGNS: Campaign[] = [
  { name: 'Verano 2026',  client: 'Bebidas del Norte',  media: ['radio','tv','streaming'], airings: 1840, target: 2000, coverage: 92,  status: 'active',    period: '01 Jun – 31 Ago 2026' },
  { name: 'Banca Digital', client: 'Banco Aurora',      media: ['tv','podcast'],           airings:  612, target:  800, coverage: 76,  status: 'active',    period: '15 May – 15 Jul 2026' },
  { name: 'Ruta Segura',  client: 'Sec. de Movilidad',  media: ['radio','tv'],             airings: 2204, target: 2200, coverage: 100, status: 'active',    period: '01 Abr – 30 Jun 2026' },
  { name: 'EcoAgua',      client: 'Fundación EcoAgua',  media: ['streaming','social'],     airings:  318, target:  500, coverage: 64,  status: 'scheduled', period: '20 Jun – 20 Sep 2026' },
  { name: 'Elige Bien',   client: 'Coalición Cívica',   media: ['radio','tv','news'],      airings:  980, target: 1500, coverage: 65,  status: 'active',    period: '01 Jun – 02 Jul 2026' },
  { name: 'Salud Total',  client: 'Clínicas Vida',      media: ['tv','radio'],             airings: 1520, target: 1500, coverage: 100, status: 'ended',     period: '01 Mar – 31 May 2026' },
]

export const MOCK_REPORTS: Report[] = [
  { name: 'Verano 2026 — Verificación de emisión', type: 'airing',    client: 'Bebidas del Norte', schedule: 'Weekly · Mon 08:00',  scheduleEs: 'Semanal · Lun 08:00', lastRun: '09 Jun 2026', recipients: 6  },
  { name: 'Ruta Segura — Resumen de cobertura',    type: 'coverage',  client: 'Sec. de Movilidad', schedule: 'Daily · 07:00',       scheduleEs: 'Diario · 07:00',      lastRun: '09 Jun 2026', recipients: 12 },
  { name: 'Banca Digital — Cuota de voz',          type: 'share',     client: 'Banco Aurora',      schedule: 'Monthly · 1st',       scheduleEs: 'Mensual · día 1',     lastRun: '01 Jun 2026', recipients: 4  },
  { name: 'Resumen ejecutivo Q2',                  type: 'exec',      client: 'Todos los clientes', schedule: 'Quarterly',          scheduleEs: 'Trimestral',          lastRun: '01 Abr 2026', recipients: 9  },
]

export const MOCK_SERIES = [620, 700, 580, 810, 760, 900, 1120, 980, 1040, 1180, 1090, 1240, 1310, 1248]
export const MOCK_SERIES_LABELS = ['27 May','29 May','31 May','02 Jun','04 Jun','06 Jun','07 Jun','08 Jun','09 Jun','10 Jun','11 Jun','12 Jun','13 Jun','Hoy']

export const MOCK_CHANNELS: { type: MediaType; value: number }[] = [
  { type: 'radio',     value: 5240 },
  { type: 'tv',        value: 3680 },
  { type: 'streaming', value: 1920 },
  { type: 'podcast',   value:  880 },
  { type: 'news',      value:  540 },
  { type: 'social',    value:  220 },
]

export const MOCK_KPIS = {
  total_airings:    12480,
  medios_activos:   7,
  campanas_activas: 5,
  score_promedio:   94,
  muy_alta:         8420,
  alta:             2840,
  moderada:          980,
  baja:              240,
}

// Last analysis time (batch — NEVER "live")
export const MOCK_ANALYSIS: { status: 'done' | 'inprogress'; time: string; date: string } = {
  status: 'done',
  time: '14:30',
  date: '09 Jun 2026',
}

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export const IS_MOCK = !supabaseUrl || !supabaseAnonKey

export type NewsDetection = {
  id: string
  source_id: string
  run_id: string
  headline: string
  summary: string
  topic: string
  start_time: number
  end_time: number
  duration: number
  clip_url: string
  detected_at: string
  sources?: { name: string }
}

export type AdDetection = {
  id: string
  source_id: string
  run_id: string
  ad_id: string
  ad_name: string
  start_time: number
  end_time: number
  duration: number
  confidence: string
  fragment: string
  detected_at: string
  sources?: { name: string; url?: string }
  reference_ad_id?: string | null
  detected_at_local?: string | null
  fingerprint_score?: number | null
  evidence_clip_url?: string | null
  detection_method?: 'llm' | 'fingerprint'
}

export type ReferenceAd = {
  id: string
  name: string
  advertiser: string | null
  duration_seconds: number | null
  audio_url: string
  fingerprint_status: 'pending' | 'processing' | 'ready' | 'error'
  fingerprint_error: string | null
  created_at: string
  updated_at: string
}

export type Source = {
  id: string
  name: string
  url: string
  type: 'youtube' | 'radio' | 'stream'
  active: boolean
  monitoring_status: 'idle' | 'running' | 'error'
  heartbeat_at: string | null
  segment_minutes: number
  total_minutes: number
  stream_queue_depth: number
  stream_lag_segments: number
  stream_lag_minutes: number
  captured_segments: number
  processed_segments: number
  failed_segments: number
  last_segment_captured_at: string | null
  last_segment_processed_at: string | null
  created_at: string
  topics?: { temas: string[]; excluir: string[] }
  ads?: { anuncios: unknown[] }
}

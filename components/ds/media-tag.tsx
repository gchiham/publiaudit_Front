import React from 'react'
import type { MediaType } from '@/lib/mock-data-ds'

const MEDIA_CONFIG: Record<MediaType, { label: string; labelEs: string; color: string }> = {
  radio:     { label: 'Radio',     labelEs: 'Radio',     color: 'var(--media-radio)' },
  tv:        { label: 'TV',        labelEs: 'TV',        color: 'var(--media-tv)' },
  streaming: { label: 'Streaming', labelEs: 'Streaming', color: 'var(--media-streaming)' },
  podcast:   { label: 'Podcast',   labelEs: 'Podcast',   color: 'var(--media-podcast)' },
  news:      { label: 'News',      labelEs: 'Prensa',    color: 'var(--media-news)' },
  social:    { label: 'Social',    labelEs: 'Social',    color: 'var(--media-social)' },
}

interface MediaTagProps {
  type: MediaType
  lang?: 'es' | 'en'
  variant?: 'pill' | 'dot'
}

export function MediaTag({ type, lang = 'es', variant = 'pill' }: MediaTagProps) {
  const cfg = MEDIA_CONFIG[type] ?? MEDIA_CONFIG.radio
  const label = lang === 'es' ? cfg.labelEs : cfg.label

  if (variant === 'dot') {
    return (
      <span className="pa-media-tag pa-media-tag--dot" style={{ color: cfg.color }}>
        <span className="pa-media-tag__dot" style={{ background: cfg.color }} />
        {label}
      </span>
    )
  }
  return (
    <span className="pa-media-tag" style={{ background: `color-mix(in srgb, ${cfg.color} 14%, transparent)`, color: cfg.color }}>
      {label}
    </span>
  )
}

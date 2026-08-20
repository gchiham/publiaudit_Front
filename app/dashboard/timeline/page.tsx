'use client'
import { useState, useRef, useEffect } from 'react'
import { CheckCircle2, Download, X } from 'lucide-react'
import { Card } from '@/components/ds/card'
import { Badge } from '@/components/ds/badge'
import { AnalysisStatus } from '@/components/ds/analysis-status'
import { useTimeline, useCampaigns, useKpis } from '@/lib/api/hooks'
import { parseAirTime, HN_STATIONS, CONFIDENCE_MAP } from '@/lib/api/types'
import type { ConfidenceLevel } from '@/lib/api/types'

// ── Helpers ───────────────────────────────────────────────────────────────

const HOURS = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]

function dotColor(match: number) {
  if (match >= 94) return 'var(--success-solid)'
  if (match >= 84) return 'oklch(62% 0.18 145)'
  if (match >= 78) return 'var(--warning-solid)'
  return 'var(--neutral-400)'
}

// ── Page ──────────────────────────────────────────────────────────────────

type AiringDetail = { ad_name: string; time: string; match: number; confidence: string }
type HourEntry = { match: number; confidence: string; airings: AiringDetail[] }
type PopoverState = { sourceIdx: number; hour: number; rect: DOMRect } | null

export default function TimelinePage() {
  const [selectedCampaign, setSelectedCampaign] = useState<string | undefined>()
  const [dateFrom, setDateFrom] = useState('2026-06-01')
  const [dateTo,   setDateTo]   = useState('2026-06-22')
  const [popover, setPopover] = useState<PopoverState>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const { data: kpis, isLoading: kpisLoading } = useKpis()
  const { data: campaigns } = useCampaigns()
  const { data: timeline, isLoading } = useTimeline({
    campaign_id: selectedCampaign,
    date_from: dateFrom,
    date_to: dateTo,
  })

  useEffect(() => {
    if (!popover) return
    function handleClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopover(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [popover])

  // ── Build SOURCES + per-source hour maps from API or mock ────────────────

  let sources: Array<{ name: string; type: string; color: string; slug: string }>
  let hourMaps: Array<Record<number, HourEntry>>
  let totalDets: number

  if (timeline && timeline.medios && timeline.medios.length > 0) {
    sources = timeline.medios.map(src => {
      const station = HN_STATIONS[src.stream_id]
      return {
        name:  station?.name ?? src.stream_id,
        type:  station?.type ?? 'radio',
        color: (station?.type ?? 'radio') === 'tv' ? 'var(--media-tv)' : 'var(--media-radio)',
        slug:  src.stream_id,
      }
    })

    hourMaps = timeline.medios.map(src => {
      const map: Record<number, HourEntry> = {}
      for (const airing of (src.airings ?? [])) {
        const { time } = parseAirTime(airing.air_time)
        const hour = parseInt(time.split(':')[0], 10)
        const score = airing.score > 100 ? Math.round(airing.score / 100) : airing.score
        const detail: AiringDetail = { ad_name: airing.ad_name, time, match: score, confidence: airing.confidence }
        if (!map[hour]) {
          map[hour] = { match: score, confidence: airing.confidence, airings: [detail] }
        } else {
          map[hour].airings.push(detail)
          if (score > map[hour].match) {
            map[hour].match = score
            map[hour].confidence = airing.confidence
          }
        }
      }
      return map
    })

    totalDets = timeline.total_airings ?? timeline.medios.reduce((s, src) => s + (src.airings?.length ?? 0), 0)
  } else {
    sources   = []
    hourMaps  = []
    totalDets = 0
  }

  return (
    <div className="pa-screen">
      <div className="pa-pagehead">
        <div>
          <p className="pa-pagehead__eyebrow">Monitoreo</p>
          <h1 className="pa-pagehead__title">Línea de tiempo</h1>
          <p className="pa-pagehead__sub">Cada emisión confirmada, por fuente y hora del día.</p>
        </div>
        <div className="pa-pagehead__actions">
          <AnalysisStatus kpis={kpis ?? null} isLoading={kpisLoading} />
          <button className="pa-btn pa-btn--secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Download size={15} /> Exportar
          </button>
        </div>
      </div>

      <Card flush>
        {/* Timeline toolbar */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px',
          borderBottom: '1px solid var(--border-subtle)', flexWrap: 'wrap',
        }}>
          {/* View tabs */}
          <div style={{ display: 'flex', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            {['Por hora', 'Por día'].map((l, i) => (
              <button key={l} style={{
                padding: '6px 16px', border: 'none', cursor: 'pointer',
                fontSize: 'var(--text-xs)', fontWeight: i === 0 ? 700 : 500,
                fontFamily: 'var(--font-sans)',
                background: i === 0 ? 'var(--accent-soft)' : 'transparent',
                color: i === 0 ? 'var(--accent-text)' : 'var(--text-tertiary)',
                transition: 'background 180ms, color 180ms',
              }}>{l}</button>
            ))}
          </div>

          {/* Date range */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            <span>Desde</span>
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              style={{ padding: '5px 10px', background: 'var(--surface-2)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-primary)' }}
            />
            <span>Hasta</span>
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              style={{ padding: '5px 10px', background: 'var(--surface-2)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-primary)' }}
            />
          </div>

          {/* Campaign filter */}
          <select
            value={selectedCampaign ?? ''}
            onChange={e => setSelectedCampaign(e.target.value || undefined)}
            style={{ padding: '5px 10px', background: 'var(--surface-2)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-sans)', cursor: 'pointer' }}
          >
            <option value="">Todas las campañas</option>
            {(campaigns ?? []).map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <div style={{ flex: 1 }} />

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {[
              { label: 'Muy alta', color: 'var(--success-solid)' },
              { label: 'Alta',     color: 'oklch(62% 0.18 145)' },
              { label: 'Moderada', color: 'var(--warning-solid)' },
              { label: 'Baja',     color: 'var(--neutral-400)' },
            ].map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-secondary)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: l.color, display: 'inline-block' }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* Gantt grid */}
        <div style={{ overflowX: 'auto' }}>
          {isLoading ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
              Cargando línea de tiempo…
            </div>
          ) : sources.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
              No hay emisiones para este rango de fechas o campaña.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
              <thead>
                <tr>
                  <th style={{
                    textAlign: 'left', padding: '8px 14px', fontSize: 11, fontWeight: 600,
                    color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em',
                    borderBottom: '1px solid var(--border-subtle)', minWidth: 160, position: 'sticky', left: 0,
                    background: 'var(--surface-1)', zIndex: 2,
                  }}>Fuente</th>
                  {HOURS.map(h => (
                    <th key={h} style={{
                      textAlign: 'center', padding: '8px 6px', fontSize: 11,
                      color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)',
                      borderBottom: '1px solid var(--border-subtle)', width: 68,
                    }}>
                      {String(h).padStart(2, '0')}:00
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sources.map((src, si) => {
                  const hourMap = hourMaps[si] ?? {}
                  return (
                    <tr key={src.slug} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      {/* Source cell */}
                      <td style={{
                        padding: '10px 14px', position: 'sticky', left: 0,
                        background: 'var(--surface-1)', zIndex: 1,
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: src.color, flexShrink: 0 }} />
                          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{src.name}</span>
                        </div>
                      </td>
                      {/* Hour cells */}
                      {HOURS.map(h => {
                        const det = hourMap[h]
                        const isOpen = popover?.sourceIdx === si && popover?.hour === h
                        return (
                          <td key={h} style={{ textAlign: 'center', padding: '8px 6px', position: 'relative' }}>
                            {det && (
                              <button
                                aria-label={`${det.airings.length} emisión${det.airings.length > 1 ? 'es' : ''} a las ${String(h).padStart(2,'0')}:00`}
                                onClick={e => {
                                  const rect = (e.target as HTMLElement).getBoundingClientRect()
                                  setPopover(isOpen ? null : { sourceIdx: si, hour: h, rect })
                                }}
                                style={{
                                  display: 'inline-flex', width: 11, height: 11, borderRadius: '50%',
                                  background: dotColor(det.match), cursor: 'pointer',
                                  transition: 'transform 180ms, box-shadow 180ms',
                                  border: isOpen ? `2px solid var(--accent)` : '2px solid transparent',
                                  padding: 0,
                                  boxShadow: isOpen ? `0 0 8px ${dotColor(det.match)}` : '0 0 0 2px transparent',
                                  transform: isOpen ? 'scale(1.5)' : 'scale(1)',
                                }}
                                onMouseEnter={e => {
                                  if (!isOpen) {
                                    (e.target as HTMLElement).style.transform = 'scale(1.5)'
                                    ;(e.target as HTMLElement).style.boxShadow = `0 0 6px ${dotColor(det.match)}`
                                  }
                                }}
                                onMouseLeave={e => {
                                  if (!isOpen) {
                                    (e.target as HTMLElement).style.transform = 'scale(1)'
                                    ;(e.target as HTMLElement).style.boxShadow = '0 0 0 2px transparent'
                                  }
                                }}
                              />
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer summary */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 16px', borderTop: '1px solid var(--border-subtle)',
          fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)',
        }}>
          <span>
            <strong style={{ color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{totalDets}</strong> emisiones confirmadas · <strong style={{ color: 'var(--text-primary)' }}>{sources.length}</strong> fuentes · {dateFrom} → {dateTo}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--success-fg)', fontWeight: 600 }}>
            <CheckCircle2 size={14} /> Verificado
          </span>
        </div>
      </Card>

      {/* Dot detail popover */}
      {popover && (() => {
        const det = hourMaps[popover.sourceIdx]?.[popover.hour]
        if (!det) return null
        const src = sources[popover.sourceIdx]
        const top = popover.rect.bottom + 8
        const left = Math.min(popover.rect.left, window.innerWidth - 320)
        return (
          <div ref={popoverRef} className="pa-popover" style={{ position: 'fixed', top, left, zIndex: 100 }}>
            <div className="pa-popover__header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: src.color }} />
                <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>{src.name}</span>
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                {String(popover.hour).padStart(2, '0')}:00 – {String(popover.hour + 2).padStart(2, '0')}:00
              </span>
              <button className="pa-icon-btn pa-icon-btn--sm" onClick={() => setPopover(null)} aria-label="Cerrar" style={{ marginLeft: 'auto' }}>
                <X size={14} />
              </button>
            </div>
            <div className="pa-popover__body">
              {det.airings.map((a, i) => {
                const conf = CONFIDENCE_MAP[a.confidence as ConfidenceLevel] ?? { label: a.confidence, tone: 'neutral' as const }
                return (
                  <div key={i} className="pa-popover__row">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
                      <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>{a.ad_name}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>{a.time}</span>
                    </div>
                    <Badge tone={conf.tone}>{conf.label}</Badge>
                  </div>
                )
              })}
            </div>
            <div className="pa-popover__footer">
              {det.airings.length} emisión{det.airings.length > 1 ? 'es' : ''} en este bloque
            </div>
          </div>
        )
      })()}
    </div>
  )
}

'use client'
import { BadgeCheck, Radio, Megaphone, Target, TrendingUp, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { KpiCard } from '@/components/ds/kpi-card'
import { Card } from '@/components/ds/card'
import { Badge } from '@/components/ds/badge'
import { MediaTag } from '@/components/ds/media-tag'
import { AnalysisStatus } from '@/components/ds/analysis-status'
import { useKpis, useAiringsByMedium, useDetections } from '@/lib/api/hooks'
import { CONFIDENCE_MAP, parseAirTime, stationName, stationType } from '@/lib/api/types'


function AiringsSparkline({ series }: { series: number[] }) {
  if (!series.length) return null
  const max = Math.max(...series, 1)
  const h = 100, w = 400, pad = 4
  const pts = series.map((v, i) => {
    const x = pad + (i / Math.max(series.length - 1, 1)) * (w - pad * 2)
    const y = pad + (h - pad * 2) - (v / max) * (h - pad * 2)
    return `${x},${y}`
  }).join(' ')
  const lastX = pad + ((series.length - 1) / Math.max(series.length - 1, 1)) * (w - pad * 2)
  const lastY = pad + (h - pad * 2) - (series[series.length - 1] / max) * (h - pad * 2)
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 130, overflow: 'visible' }}>
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <polygon points={`${pad},${h - pad} ${pts} ${w - pad},${h - pad}`} fill="url(#sg)" />
      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="2.5"
        strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lastX} cy={lastY} r="4" fill="var(--accent)" />
      <circle cx={lastX} cy={lastY} r="7" fill="var(--accent)" fillOpacity="0.2" />
    </svg>
  )
}

export default function DashboardPage() {
  const { data: kpis,    isLoading: kL } = useKpis()
  const { data: medios,  isLoading: mL } = useAiringsByMedium(30)
  const { data: detPage, isLoading: dL } = useDetections({ page: 1, page_size: 5 })

  const loading = kL || mL || dL

  const ZERO_KPIS = { total_airings: 0, medios_activos: 0, campanas_activas: 0, score_promedio: 0, muy_alta: 0, alta: 0, moderada: 0, baja: 0 }
  const K = kpis ?? ZERO_KPIS as any
  const series  = kpis?.serie_7d?.map(d => d.airings) ?? []
  const seriesLabels = kpis?.serie_7d?.map(d => {
    const dt = new Date(d.fecha)
    return dt.toLocaleDateString('es', { day:'2-digit', month:'short', timeZone:'UTC' })
  }) ?? []

  const channels = (medios ?? []).map(m => ({ slug: m.medio, name: stationName(m.medio, m.stream_name), value: m.airings, type: stationType(m.medio, m.media_type) }))

  const totalChannels = channels.reduce((s, c) => s + c.value, 0)
  const recentDets    = detPage?.results ?? []

  const confBars = [
    { label: 'Muy alta', val: K.muy_alta,  color: 'var(--success-solid)' },
    { label: 'Alta',     val: K.alta,      color: 'oklch(68% 0.17 145)' },
    { label: 'Moderada', val: K.moderada,  color: 'var(--warning-solid)' },
    { label: 'Baja',     val: K.baja,      color: 'var(--neutral-400)' },
  ]
  const confTotal = confBars.reduce((s, b) => s + b.val, 0) || 1

  return (
    <div className="pa-screen">
      {/* Page header */}
      <div className="pa-pagehead">
        <div>
          <p className="pa-pagehead__eyebrow">Dashboard</p>
          <h1 className="pa-pagehead__title">Panel de Monitoreo</h1>
          <p className="pa-pagehead__sub">Emisiones confirmadas en tus campañas activas.</p>
        </div>
        <div className="pa-pagehead__actions">
          <AnalysisStatus kpis={kpis ?? null} isLoading={kL} />
        </div>
      </div>

      {/* KPIs */}
      <div className="pa-kpigrid">
        <KpiCard label="Transmisiones" value={loading ? '—' : K.total_airings.toLocaleString('es')}
          icon={<BadgeCheck size={16} />} caption="confirmadas · 30 días" />
        <KpiCard label="Medios activos" value={loading ? '—' : K.medios_activos}
          icon={<Radio size={16} />} caption="señales monitoreadas" />
        <KpiCard label="Campañas" value={loading ? '—' : K.campanas_activas}
          icon={<Megaphone size={16} />} caption="activas en curso" />
        <KpiCard label="Confianza" value={loading ? '—' : (K.score_promedio > 100 ? Math.round(K.score_promedio / 100) : K.score_promedio)} unit="%"
          icon={<Target size={16} />} caption="promedio de detección" />
      </div>

      {/* Airings chart + Media mix */}
      <div className="pa-dash-row">
        <Card title="Emisiones confirmadas por día"
          actions={
            <div style={{ display:'flex', gap:6 }}>
              {['7 días','30 días'].map((l,i) => (
                <button key={l} className="pa-btn pa-btn--ghost pa-btn--sm"
                  style={{ color: i===1?'var(--accent-text)':undefined, background: i===1?'var(--accent-soft)':undefined }}>{l}</button>
              ))}
            </div>
          }>
          <div style={{ display:'flex', alignItems:'baseline', gap:10, marginBottom:8 }}>
            <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:30, letterSpacing:'-0.02em', color:'var(--text-strong)' }}>
              {K.total_airings.toLocaleString('es')}
            </span>
            {kpis && <span style={{ color:'var(--success-fg)', fontWeight:600, fontSize:13, display:'inline-flex', alignItems:'center', gap:3 }}>
              <TrendingUp size={14} /> confirmadas
            </span>}
          </div>
          <AiringsSparkline series={series} />
          {seriesLabels.length > 0 && (
            <div className="pa-axis">
              {[seriesLabels[0], seriesLabels[Math.floor(seriesLabels.length/2)], seriesLabels[seriesLabels.length-1]].filter(Boolean).map(l => <span key={l}>{l}</span>)}
            </div>
          )}
        </Card>

        <Card title="Emisiones por medio">
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {channels.slice(0,5).map(ch => {
              const pct = Math.round((ch.value / totalChannels) * 100) || 0
              const color = ch.type === 'tv' ? 'var(--media-tv)' : 'var(--media-radio)'
              return (
                <div key={ch.slug} style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ minWidth:90, fontSize:12, color:'var(--text-secondary)', fontWeight:500 }}>{ch.name}</span>
                  <div style={{ flex:1, height:6, background:'var(--surface-3)', borderRadius:999, overflow:'hidden' }}>
                    <div style={{ width:`${pct}%`, height:'100%', background:color, borderRadius:999 }} />
                  </div>
                  <span style={{ fontVariantNumeric:'tabular-nums', fontSize:12, color:'var(--text-secondary)', fontWeight:600, width:46, textAlign:'right' }}>{ch.value.toLocaleString('es')}</span>
                </div>
              )
            })}
            <div style={{ marginTop:8, paddingTop:10, borderTop:'1px solid var(--border-subtle)', display:'flex', justifyContent:'space-between', fontSize:12, color:'var(--text-tertiary)' }}>
              <span>Total confirmadas</span>
              <span style={{ fontWeight:600, color:'var(--text-strong)', fontFamily:'var(--font-mono)' }}>{totalChannels.toLocaleString('es')}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Confidence bars + Recent detections */}
      <div className="pa-dash-2col">
        <Card title="Confianza de detección">
          <div className="pa-conf-bars">
            {confBars.map(b => (
              <div key={b.label} className="pa-conf-row">
                <span className="pa-conf-label">{b.label}</span>
                <div className="pa-conf-bar-wrap">
                  <div className="pa-conf-bar" style={{ width:`${Math.round((b.val/confTotal)*100)}%`, background:b.color }} />
                </div>
                <span className="pa-conf-count pa-mono">{b.val.toLocaleString('es')}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Emisiones recientes" flush
          actions={
            <Link href="/dashboard/transmisiones" className="pa-btn pa-btn--ghost pa-btn--sm"
              style={{ display:'inline-flex', alignItems:'center', gap:5 }}>
              Ver todas <ArrowRight size={14} />
            </Link>
          }>
          <div className="pa-table-wrap">
            <table className="pa-table">
              <thead><tr><th>Hora</th><th>Anuncio</th><th>Señal</th><th>Estado</th></tr></thead>
              <tbody>
                {recentDets.map((r: any) => {
                  const isReal = 'air_time_hn' in r
                  const { time, date } = isReal ? parseAirTime(r.air_time_hn) : { time: r.time, date: r.date }
                  const conf = isReal ? CONFIDENCE_MAP[r.confidence_level as 'very_high'|'high'|'medium'|'low'] : { label: r.status === 'confirmed' ? 'Confirmada' : r.status === 'partial' ? 'Parcial' : 'En revisión', tone: r.status === 'confirmed' ? 'success' : r.status === 'partial' ? 'warning' : 'info' }
                  const sourceName = isReal ? stationName(r.stream_id, r.stream_name) : r.source
                  const sourceType = isReal ? stationType(r.stream_id, r.media_type) : 'radio'
                  return (
                    <tr key={r.id}>
                      <td>
                        <div className="pa-cell-time">
                          <span className="pa-mono">{time}</span>
                          <span className="pa-cell-time__date">{date}</span>
                        </div>
                      </td>
                      <td><div className="pa-cell-ad"><span className="pa-cell-ad__name" style={{fontSize:13}}>{isReal ? r.ad_name : r.ad}</span><span className="pa-cell-ad__id">{sourceName}</span></div></td>
                      <td><span style={{fontSize:11,fontWeight:600,color:sourceType==='tv'?'var(--media-tv)':'var(--media-radio)'}}>{sourceType.toUpperCase()}</span></td>
                      <td><Badge tone={conf.tone as any}>{conf.label}</Badge></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}

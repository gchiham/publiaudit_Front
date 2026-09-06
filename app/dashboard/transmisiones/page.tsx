'use client'
import { useState } from 'react'
import { Search, Download, Filter, ChevronLeft, ChevronRight, CirclePlay, Loader } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@clerk/nextjs'
import { Card } from '@/components/ds/card'
import { AnalysisStatus } from '@/components/ds/analysis-status'
import { EmptyState } from '@/components/ds/empty-state'
import { useDetections, useKpis } from '@/lib/api/hooks'
import { getClipUrl } from '@/lib/api/mutations'
import { CONFIDENCE_MAP, parseAirTime, HN_STATIONS, stationName, stationType, type ConfidenceLevel } from '@/lib/api/types'

const CONF_TABS: Array<{ key: string; label: string; confFilter?: ConfidenceLevel[] }> = [
  { key: 'all',        label: 'Todas' },
  { key: 'confirmed',  label: 'Confirmadas',  confFilter: ['very_high','high'] },
  { key: 'partial',    label: 'Parciales',    confFilter: ['medium'] },
  { key: 'review',     label: 'En revisión',  confFilter: ['low'] },
]

export default function TransmisionesPage() {
  const { getToken } = useAuth()
  const { data: kpis, isLoading: kpisLoading } = useKpis()
  const [tab,  setTab]  = useState('all')
  const [page, setPage] = useState(1)
  const [playingId, setPlayingId] = useState<number|null>(null)
  const [search, setSearch] = useState('')
  const [streamId, setStreamId] = useState('')

  const activeTab = CONF_TABS.find(t => t.key === tab)!
  const { data: detPage, isLoading } = useDetections({
    page,
    page_size: 50,
    ...(streamId ? { stream_id: streamId } : {}),
    ...(activeTab.confFilter?.length === 1 ? { confidence: activeTab.confFilter[0] } : {}),
    ...(search.trim() ? { q: search.trim() } : {}),
  })

  const detections = detPage?.results ?? []
  const total   = detPage?.total  ?? 0
  const pages   = detPage?.pages  ?? 1

  async function handlePlay(detId: number, hasClip: boolean) {
    if (!hasClip) return
    setPlayingId(detId)
    try {
      const url = await getClipUrl(detId, getToken)
      window.open(url, '_blank')
    } catch {
      toast.error('No se pudo cargar el clip. Intenta de nuevo.')
    } finally {
      setPlayingId(null)
    }
  }

  return (
    <div className="pa-screen">
      <div className="pa-pagehead">
        <div>
          <p className="pa-pagehead__eyebrow">Detecciones</p>
          <h1 className="pa-pagehead__title">Transmisiones</h1>
          <p className="pa-pagehead__sub">Cada emisión confirmada en el último análisis.</p>
        </div>
        <div className="pa-pagehead__actions">
          <AnalysisStatus kpis={kpis ?? null} isLoading={kpisLoading} />
          <button className="pa-btn pa-btn--secondary" style={{ display:'inline-flex', alignItems:'center', gap:6 }}>
            <Download size={15} /> Exportar
          </button>
        </div>
      </div>

      <Card flush>
        {/* Filter bar */}
        <div className="pa-filterbar">
          <div className="pa-filterbar__search">
            <Search size={15} />
            <input placeholder="Buscar campañas, anuncios, fuentes…" value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }} />
          </div>
          <select className="pa-btn pa-btn--secondary pa-btn--sm" style={{ cursor:'pointer', paddingLeft:10 }}
            value={streamId} onChange={e => { setStreamId(e.target.value); setPage(1) }}>
            <option value="">Todas las señales</option>
            {Object.entries(HN_STATIONS).map(([slug, s]) => (
              <option key={slug} value={slug}>{s.name}</option>
            ))}
          </select>
          <div style={{ flex:1 }} />
          {isLoading && <Loader size={15} style={{ color:'var(--text-tertiary)', animation:'pa-spin 1s linear infinite' }} />}
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:0, padding:'0 18px', borderBottom:'1px solid var(--border-subtle)' }}>
          {CONF_TABS.map((t) => {
            const active = tab === t.key
            return (
              <button key={t.key} onClick={() => { setTab(t.key); setPage(1) }} style={{
                display:'flex', alignItems:'center', gap:7, padding:'12px 16px',
                borderTop:'none', borderLeft:'none', borderRight:'none',
                borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                fontWeight: active ? 600 : 500, fontSize:'var(--text-sm)',
                cursor:'pointer', background:'none',
                fontFamily:'var(--font-sans)',
                transition: 'color 180ms, border-color 180ms',
              }}>
                {t.label}
                {/* Solo la pestaña activa tiene un conteo confiable — la API pagina por filtro,
                    no da conteos de las 4 pestañas en una sola llamada. */}
                {active && (
                  <span style={{
                    fontSize:11, fontWeight:600, padding:'2px 7px', borderRadius:999,
                    background: 'var(--accent-soft)', color: 'var(--accent-text)',
                    fontVariantNumeric:'tabular-nums', transition: 'background 180ms, color 180ms',
                  }}>
                    {total}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Table */}
        {isLoading ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
            Cargando transmisiones…
          </div>
        ) : detections.length === 0 ? (
          <EmptyState
            icon={Filter}
            title="Sin resultados"
            description="No hay detecciones que coincidan con este filtro."
          />
        ) : (
        <div className="pa-table-wrap">
          <table className="pa-table">
            <thead>
              <tr>
                <th>Hora</th><th>Campaña</th><th>Anuncio</th>
                <th>Señal</th><th>Tipo</th>
                <th className="pa-num">Score</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {detections.map(r => {
                const { time, date } = parseAirTime(r.air_time_hn)
                const conf = CONFIDENCE_MAP[r.confidence_level]
                const sourceName = stationName(r.stream_id, r.stream_name)
                const sourceType = stationType(r.stream_id, r.media_type)
                const hasClip = !!r.clip_s3_key
                const isPlaying = playingId === r.id
                return (
                  <tr key={r.id} className="pa-row-click">
                    <td><div className="pa-cell-time"><span className="pa-mono">{time}</span><span className="pa-cell-time__date">{date}</span></div></td>
                    <td className="pa-cell-muted pa-nowrap" style={{fontSize:'var(--text-sm)'}}>{r.campaign_name}</td>
                    <td><div className="pa-cell-ad"><span className="pa-cell-ad__name">{r.ad_name}</span><span className="pa-cell-ad__id pa-mono">DET-{r.id}</span></div></td>
                    <td className="pa-cell-muted" style={{fontSize:'var(--text-sm)'}}>{sourceName}</td>
                    <td><span style={{fontSize:11,fontWeight:700,color:sourceType==='tv'?'var(--media-tv)':'var(--media-radio)',letterSpacing:'0.04em'}}>{sourceType.toUpperCase()}</span></td>
                    <td className="pa-num">
                      <span className="pa-mono" style={{fontSize:12.5,color:conf.tone==='success'?'var(--success-fg)':conf.tone==='warning'?'var(--warning-fg)':'var(--text-tertiary)',fontWeight:600}}>
                        {conf.label}
                      </span>
                    </td>
                    <td className="pa-table__row-action">
                      <button className="pa-icon-btn pa-icon-btn--sm" aria-label="Reproducir clip"
                        onClick={() => handlePlay(r.id, hasClip)}
                        disabled={!hasClip || isPlaying}
                        style={{ opacity: hasClip ? 1 : 0.3 }}>
                        {isPlaying ? <Loader size={15} style={{ animation:'pa-spin 1s linear infinite' }} /> : <CirclePlay size={16} />}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        )}

        {/* Footer */}
        {!isLoading && detections.length > 0 && (
        <div className="pa-table-foot">
          <span>Mostrando <strong>{detections.length}</strong> de <strong>{total.toLocaleString('es')}</strong> emisiones</span>
          <div className="pa-pager">
            <button className="pa-icon-btn pa-icon-btn--secondary pa-icon-btn--sm"
              aria-label="Anterior" disabled={page<=1} onClick={() => setPage(p=>p-1)}>
              <ChevronLeft size={15} />
            </button>
            <span className="pa-pager__page">{page}</span>
            <span className="pa-pager__of">/ {pages}</span>
            <button className="pa-icon-btn pa-icon-btn--secondary pa-icon-btn--sm"
              aria-label="Siguiente" disabled={page>=pages} onClick={() => setPage(p=>p+1)}>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
        )}
      </Card>
    </div>
  )
}

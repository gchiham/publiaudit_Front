'use client'
import { Activity, Radio, Tv } from 'lucide-react'
import { Card } from '@/components/ds/card'
import { KpiCard } from '@/components/ds/kpi-card'
import { Badge } from '@/components/ds/badge'
import { useMediaSources } from '@/lib/api/hooks'
import type { MediaSource, HealthStatus } from '@/lib/api/types'

const HEALTH_TONE: Record<HealthStatus, 'success'|'warning'|'danger'> = {
  healthy:  'success',
  degraded: 'warning',
  offline:  'danger',
}
const HEALTH_LABEL: Record<HealthStatus, string> = {
  healthy:  'En línea',
  degraded: 'Degradada',
  offline:  'Fuera de línea',
}

export default function FuentesPage() {
  const { data: sources, isLoading } = useMediaSources()

  const radio = (sources ?? []).filter(s => s.media_type === 'radio')
  const tv    = (sources ?? []).filter(s => s.media_type === 'tv')
  const online = (sources ?? []).filter(s => s.health_status === 'healthy').length

  return (
    <div className="pa-screen">
      <div className="pa-pagehead">
        <div>
          <p className="pa-pagehead__eyebrow">Monitoreo</p>
          <h1 className="pa-pagehead__title">Biblioteca de Medios</h1>
          <p className="pa-pagehead__sub">Las {sources?.length ?? 16} señales hondureñas asignadas a tu cuenta.</p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="pa-kpigrid">
        <KpiCard label="Señales activas" value={sources?.length ?? 16} icon={<Activity size={16} />} caption="asignadas" />
        <KpiCard label="En línea ahora" value={online} icon={<Activity size={16} />} caption="operativas" />
        <KpiCard label="Radio" value={radio.length} icon={<Radio size={16} />} caption="señales" />
        <KpiCard label="TV" value={tv.length} icon={<Tv size={16} />} caption="canales" />
      </div>

      {/* Radio */}
      {radio.length > 0 && (
        <Card title="Radio" flush>
          <SourceTable sources={radio} />
        </Card>
      )}

      {/* TV */}
      {tv.length > 0 && (
        <Card title="Televisión" flush>
          <SourceTable sources={tv} />
        </Card>
      )}

      {!sources && (
        <Card title="Señales monitoreadas" flush>
          <div style={{ padding:24, textAlign:'center', color:'var(--text-tertiary)', fontSize:'var(--text-sm)' }}>
            {isLoading ? 'Cargando señales…' : 'No hay señales disponibles.'}
          </div>
        </Card>
      )}
    </div>
  )
}

function SourceTable({ sources }: { sources: MediaSource[] }) {
  return (
    <div className="pa-table-wrap">
      <table className="pa-table">
        <thead>
          <tr>
            <th>Señal</th>
            <th>Frecuencia</th>
            <th>Estado</th>
            <th className="pa-num">Detecciones</th>
          </tr>
        </thead>
        <tbody>
          {sources.map(s => (
            <tr key={s.id}>
              <td>
                <div style={{ display:'flex', flexDirection:'column', lineHeight:1.3 }}>
                  <span style={{ fontWeight:600, color:'var(--text-strong)', fontSize:'var(--text-sm)' }}>{s.name}</span>
                  <span style={{ fontSize:11, color:'var(--text-tertiary)' }}>{s.slug}</span>
                </div>
              </td>
              <td className="pa-cell-muted" style={{ fontSize:'var(--text-sm)' }}>
                {s.frequency_channel ?? '—'}
              </td>
              <td>
                <Badge tone={HEALTH_TONE[s.health_status]} dot={s.health_status === 'healthy'}>
                  {HEALTH_LABEL[s.health_status]}
                </Badge>
              </td>
              <td className="pa-num">
                <span className="pa-mono" style={{ fontWeight:600, color:'var(--text-strong)' }}>
                  {s.total_detecciones.toLocaleString('es')}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

import { FileCheck, PieChart, BarChart3, FileText, ChevronRight, Clock, Sparkles } from 'lucide-react'
import { Card } from '@/components/ds/card'
import { Badge } from '@/components/ds/badge'
import { Avatar } from '@/components/ds/avatar'
import { MOCK_REPORTS } from '@/lib/mock-data-ds'

export const dynamic = 'force-static'

const REPORT_ICONS = {
  airing:   { icon: FileCheck, bg: 'var(--accent-soft)',   color: 'var(--accent-text)' },
  coverage: { icon: PieChart,  bg: 'var(--success-bg)',    color: 'var(--success-fg)' },
  share:    { icon: BarChart3, bg: 'var(--warning-bg)',    color: 'var(--warning-fg)' },
  exec:     { icon: FileText,  bg: 'var(--info-bg)',       color: 'var(--info-fg)' },
} as const

const REPORT_LABEL = {
  airing:   'Verificación de emisión',
  coverage: 'Resumen de cobertura',
  share:    'Cuota de voz',
  exec:     'Resumen ejecutivo',
}

export default function ReportesPage() {
  return (
    <div className="pa-screen">
      <div className="pa-pagehead">
        <div>
          <h1 className="pa-pagehead__title">Reportes</h1>
          <p className="pa-pagehead__sub">Verificación e insights, listos para compartir.</p>
        </div>
        <div className="pa-pagehead__actions">
          <Badge tone="info"><Sparkles size={12} style={{ marginRight: 4 }} />Próximamente</Badge>
        </div>
      </div>

      {/* Report type templates */}
      <div>
        <div className="pa-section-label" style={{ marginBottom: 14 }}>Tipos de reporte</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
          {(Object.keys(REPORT_ICONS) as Array<keyof typeof REPORT_ICONS>).map(type => {
            const cfg = REPORT_ICONS[type]
            const Icon = cfg.icon
            return (
              <button key={type} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: 16, cursor: 'pointer', textAlign: 'left',
                background: 'var(--surface-1)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-xs)', transition: 'var(--transition-control)',
              }}>
                <span style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: cfg.bg, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={18} />
                </span>
                <span style={{ flex: 1, fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>
                  {REPORT_LABEL[type]}
                </span>
                <ChevronRight size={15} style={{ color: 'var(--text-tertiary)' }} />
              </button>
            )
          })}
        </div>
      </div>

      {/* Scheduled reports */}
      <Card title="Reportes programados" flush
        actions={<span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontStyle: 'italic' }}>Vista previa — próximamente</span>}>
        <div style={{ padding: '10px 20px', background: 'var(--info-bg)', borderBottom: '1px solid var(--border-subtle)', fontSize: 'var(--text-xs)', color: 'var(--info-fg)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={12} /> Esta sección muestra datos de ejemplo. La generación automática de reportes estará disponible próximamente.
        </div>
        <div className="pa-table-wrap">
          <table className="pa-table">
            <thead>
              <tr>
                <th>Reporte</th>
                <th>Cliente</th>
                <th>Programación</th>
                <th>Última ejecución</th>
                <th className="pa-num">Destinatarios</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {MOCK_REPORTS.map(r => {
                const cfg = REPORT_ICONS[r.type]
                const Icon = cfg.icon
                return (
                  <tr key={r.name} className="pa-row-click">
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                        <span style={{ width: 34, height: 34, borderRadius: 'var(--radius-md)', background: cfg.bg, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon size={16} />
                        </span>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>{r.name}</div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>{REPORT_LABEL[r.type]}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>{r.client}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                        <Clock size={13} /> {r.scheduleEs}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>{r.lastRun}</td>
                    <td className="pa-num">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 7 }}>
                        <div style={{ display: 'flex' }}>
                          {Array.from({ length: Math.min(r.recipients, 3) }).map((_, i) => (
                            <Avatar key={i} name={'User ' + i} size={22} />
                          ))}
                        </div>
                        {r.recipients > 3 && (
                          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', fontWeight: 600 }}>+{r.recipients - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="pa-table__row-action">
                      <button className="pa-icon-btn pa-icon-btn--sm" aria-label="Ver reporte"><ChevronRight size={15} /></button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

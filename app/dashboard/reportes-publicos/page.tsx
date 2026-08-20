'use client'
import { useState } from 'react'
import { Link2, Eye, Copy, Check, Plus, Globe, Lock, BarChart3, FileCheck, PieChart, FileText, Share2, Power, PowerOff, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@clerk/nextjs'
import { useSWRConfig } from 'swr'
import { Card } from '@/components/ds/card'
import { Badge } from '@/components/ds/badge'
import { EmptyState } from '@/components/ds/empty-state'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { ReportDialog } from '@/components/report-dialog'
import { useReports } from '@/lib/api/hooks'
import { toggleReport, deleteReport } from '@/lib/api/mutations'
import type { Report } from '@/lib/api/types'

const TYPE_ICONS = {
  airing:   { icon: FileCheck, bg: 'var(--accent-soft)',  color: 'var(--accent-text)' },
  coverage: { icon: PieChart,  bg: 'var(--success-bg)',   color: 'var(--success-fg)' },
  share:    { icon: BarChart3, bg: 'var(--warning-bg)',   color: 'var(--warning-fg)' },
  exec:     { icon: FileText,  bg: 'var(--info-bg)',      color: 'var(--info-fg)' },
}

export default function ReportesPublicosPage() {
  const { getToken } = useAuth()
  const { mutate } = useSWRConfig()
  const { data: reportsData, isLoading } = useReports()
  const [copied, setCopied] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ token: string; name: string } | null>(null)
  const [togglingToken, setTogglingToken] = useState<string | null>(null)

  const rows = (reportsData ?? []).map((r: Report) => ({
    id: r.token,
    name: r.title,
    client: r.client_name ?? r.campaign_name ?? '—',
    slug: r.token,
    type: 'airing' as const,
    views: r.access_count,
    status: r.visibility,
    isActive: r.is_active,
    updated: new Date(r.created_at).toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' }),
    url: r.url,
  }))

  const totalViews = rows.reduce((s, r) => s + r.views, 0)
  const pubCount = rows.filter(r => r.status === 'public').length

  function revalidate() {
    mutate((key: unknown) => typeof key === 'string' && key.includes('/api/reports'))
  }

  async function handleToggle(token: string, nextActive: boolean) {
    setTogglingToken(token)
    try {
      await toggleReport(token, nextActive, getToken)
      toast.success(nextActive ? 'Reporte activado' : 'Reporte desactivado')
      revalidate()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al cambiar el estado')
    } finally {
      setTogglingToken(null)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteReport(deleteTarget.token, getToken)
      toast.success(`"${deleteTarget.name}" eliminado`)
      revalidate()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al eliminar')
    }
  }

  return (
    <div className="pa-screen">
      <div className="pa-pagehead">
        <div>
          <h1 className="pa-pagehead__title">Reportes públicos</h1>
          <p className="pa-pagehead__sub">Comparte evidencia verificada con tus clientes sin necesidad de login.</p>
        </div>
        <div className="pa-pagehead__actions">
          <button className="pa-btn pa-btn--primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => setDialogOpen(true)}>
            <Plus size={15} /> Nuevo reporte público
          </button>
        </div>
      </div>

      <ReportDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
        {[
          { label: 'Reportes publicados', value: pubCount, icon: Globe },
          { label: 'Vistas totales',      value: totalViews, icon: Eye },
          { label: 'Reportes privados',   value: rows.length - pubCount, icon: Lock },
        ].map(s => {
          const Icon = s.icon
          return (
            <div key={s.label} className="pa-kpi">
              <div className="pa-kpi__head">
                <span className="pa-kpi__label">{s.label}</span>
                <span className="pa-kpi__icon"><Icon size={15} /></span>
              </div>
              <div className="pa-kpi__value" style={{ fontSize: 28 }}>{s.value}</div>
            </div>
          )
        })}
      </div>

      {/* Reports list */}
      <Card title="Todos los reportes" flush>
        {isLoading ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
            Cargando reportes…
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Share2}
            title="No hay reportes públicos"
            description="Crea un reporte público para compartir evidencia verificada con tus clientes sin necesidad de login."
            action={{ label: 'Nuevo reporte público', onClick: () => setDialogOpen(true) }}
          />
        ) : (
        <div className="pa-table-wrap">
          <table className="pa-table">
            <thead>
              <tr>
                <th>Reporte</th>
                <th>URL pública</th>
                <th className="pa-num">Vistas</th>
                <th>Estado</th>
                <th>Actualizado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const cfg = TYPE_ICONS[r.type]
                const Icon = cfg.icon
                return (
                  <tr key={r.id} className="pa-row-click">
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                        <span style={{
                          width: 34, height: 34, borderRadius: 'var(--radius-md)',
                          background: cfg.bg, color: cfg.color,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}><Icon size={16} /></span>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>{r.name}</div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>{r.client}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {r.status === 'public' ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-tertiary)' }}>{r.url}</span>
                          <button
                            className="pa-icon-btn pa-icon-btn--sm"
                            aria-label="Copiar URL"
                            title="Copiar URL"
                            onClick={e => { e.stopPropagation(); navigator.clipboard.writeText(r.url).then(() => { setCopied(r.id); setTimeout(() => setCopied(null), 2000) }) }}
                          >
                            {copied === r.id ? <Check size={13} /> : <Copy size={13} />}
                          </button>
                          <button
                            className="pa-icon-btn pa-icon-btn--sm"
                            aria-label="Abrir"
                            title="Abrir reporte"
                            onClick={e => { e.stopPropagation(); window.open(r.url, '_blank') }}
                          >
                            <Link2 size={13} />
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Lock size={12} /> Solo con invitación
                        </span>
                      )}
                    </td>
                    <td className="pa-num">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
                        <Eye size={12} style={{ color: 'var(--text-tertiary)' }} />
                        <span className="pa-mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{r.views}</span>
                      </div>
                    </td>
                    <td>
                      <Badge tone={r.status === 'public' ? 'success' : 'neutral'}>
                        {r.status === 'public' ? 'Público' : 'Privado'}
                      </Badge>
                    </td>
                    <td style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-xs)' }}>{r.updated}</td>
                    <td className="pa-table__row-action">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <button
                          className="pa-icon-btn pa-icon-btn--sm"
                          aria-label={r.isActive ? 'Desactivar reporte' : 'Activar reporte'}
                          title={r.isActive ? 'Desactivar reporte' : 'Activar reporte'}
                          disabled={togglingToken === r.slug}
                          onClick={e => { e.stopPropagation(); handleToggle(r.slug, !r.isActive) }}
                        >
                          {r.isActive ? <Power size={14} /> : <PowerOff size={14} style={{ color: 'var(--text-tertiary)' }} />}
                        </button>
                        <button
                          className="pa-icon-btn pa-icon-btn--sm"
                          aria-label="Eliminar reporte"
                          title="Eliminar reporte"
                          onClick={e => { e.stopPropagation(); setDeleteTarget({ token: r.slug, name: r.name }) }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Eliminar reporte público"
        description={`"${deleteTarget?.name}" se eliminará permanentemente. El link dejará de funcionar de inmediato. Esta acción no se puede deshacer.`}
      />
    </div>
  )
}

'use client'
import { useState, useMemo } from 'react'
import { Search, Download, Plus, ChevronRight, Trash2, Pencil, Megaphone } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useAuth } from '@clerk/nextjs'
import { useSWRConfig } from 'swr'
import { Card } from '@/components/ds/card'
import { Badge } from '@/components/ds/badge'
import { Avatar } from '@/components/ds/avatar'
import { useCampaigns } from '@/lib/api/hooks'
import { deleteCampaign } from '@/lib/api/mutations'
import { CampaignDialog } from '@/components/campaign-dialog'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { EmptyState } from '@/components/ds/empty-state'
import type { Campaign, CampaignStatus } from '@/lib/api/types'
import { MOCK_CAMPAIGNS } from '@/lib/mock-data-ds'

const STATUS_TONE: Record<CampaignStatus|string, 'success'|'info'|'warning'|'neutral'> = {
  active:   'success',
  paused:   'warning',
  archived: 'neutral',
}
const STATUS_LABEL: Record<CampaignStatus|string, string> = {
  active:   'Activa',
  paused:   'Pausada',
  archived: 'Archivada',
}

function periodLabel(c: Campaign): string {
  if (!c.start_date && !c.end_date) return c.campaign_type === 'ongoing' ? 'Continua' : '—'
  const fmt = (d: string) => new Date(d).toLocaleDateString('es', { day:'2-digit', month:'short', year:'numeric', timeZone:'UTC' })
  return [c.start_date && fmt(c.start_date), c.end_date && fmt(c.end_date)].filter(Boolean).join(' – ')
}

export default function CampanasPage() {
  const router = useRouter()
  const { getToken } = useAuth()
  const { mutate } = useSWRConfig()
  const { data: campaigns, isLoading } = useCampaigns()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Campaign | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Campaign | null>(null)

  const allRows = campaigns ?? MOCK_CAMPAIGNS.map(m => ({
    id: m.name, name: m.name, client_name: m.client, total_airings: m.airings,
    status: m.status === 'ended' ? 'archived' : m.status as CampaignStatus,
    campaign_type: 'scheduled' as const,
    start_date: null, end_date: null, description: null,
    budget_usd: null, created_at: '', client_id: '', total_ads: 0,
  } as Campaign))

  const rows = useMemo(() => {
    let filtered = allRows
    if (statusFilter) filtered = filtered.filter(c => c.status === statusFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(q) || c.client_name?.toLowerCase().includes(q)
      )
    }
    return filtered
  }, [allRows, search, statusFilter])

  const active = allRows.filter(c => c.status === 'active').length
  const total  = allRows.reduce((s, c) => s + c.total_airings, 0)

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteCampaign(deleteTarget.id, getToken)
      toast.success(`"${deleteTarget.name}" eliminada`)
      mutate((key: unknown) => typeof key === 'string' && key.includes('/api/campaigns'))
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al eliminar')
    }
  }

  return (
    <div className="pa-screen">
      <div className="pa-pagehead">
        <div>
          <p className="pa-pagehead__eyebrow">Gestión</p>
          <h1 className="pa-pagehead__title">Campañas</h1>
          <p className="pa-pagehead__sub">Sigue la entrega en cada canal.</p>
        </div>
        <div className="pa-pagehead__actions">
          <button className="pa-btn pa-btn--secondary" style={{ display:'inline-flex', alignItems:'center', gap:6 }}>
            <Download size={15} /> Exportar
          </button>
          <button className="pa-btn pa-btn--accent" style={{ display:'inline-flex', alignItems:'center', gap:6 }}
            onClick={() => { setEditTarget(null); setDialogOpen(true) }}>
            <Plus size={15} /> Nueva campaña
          </button>
        </div>
      </div>

      <Card flush>
        <div className="pa-filterbar">
          <div className="pa-filterbar__search">
            <Search size={15} />
            <input placeholder="Buscar campañas…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="pa-btn pa-btn--secondary pa-btn--sm" style={{ cursor:'pointer', paddingLeft:10 }}
            value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">Todos los estados</option>
            <option value="active">Activa</option>
            <option value="paused">Pausada</option>
            <option value="archived">Archivada</option>
          </select>
          <div style={{ flex:1 }} />
          <span style={{ fontSize:'var(--text-xs)', color:'var(--text-tertiary)' }}>
            {active} activas · {total.toLocaleString('es')} emisiones totales
          </span>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title={search || statusFilter ? 'Sin resultados' : 'No hay campañas'}
            description={search || statusFilter ? 'Prueba con otro filtro o término de búsqueda.' : 'Crea tu primera campaña para comenzar el monitoreo.'}
            action={!search && !statusFilter ? { label: 'Nueva campaña', onClick: () => { setEditTarget(null); setDialogOpen(true) } } : undefined}
          />
        ) : (
        <div className="pa-table-wrap">
          <table className="pa-table">
            <thead>
              <tr>
                <th>Campaña</th>
                <th className="pa-num">Emisiones</th>
                <th className="pa-num">Anuncios</th>
                <th>Periodo</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id} className="pa-row-click" onClick={() => router.push('/dashboard/campanas/' + row.id)}>
                  <td>
                    <div className="pa-cell-campaign">
                      <Avatar name={row.client_name} shape="square" size={34} />
                      <div>
                        <div className="pa-cell-campaign__name">{row.name}</div>
                        <div className="pa-cell-campaign__client">{row.client_name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="pa-num">
                    <div className="pa-cell-airings">
                      <span className="pa-mono pa-cell-airings__n">{row.total_airings.toLocaleString('es')}</span>
                      <span className="pa-cell-airings__t">confirmadas</span>
                    </div>
                  </td>
                  <td className="pa-num">
                    <span className="pa-mono" style={{ fontWeight:600, color:'var(--text-strong)' }}>{row.total_ads}</span>
                  </td>
                  <td className="pa-cell-muted pa-nowrap" style={{ fontSize:'var(--text-xs)' }}>{periodLabel(row)}</td>
                  <td>
                    <Badge tone={STATUS_TONE[row.status]}>
                      {STATUS_LABEL[row.status] ?? row.status}
                    </Badge>
                  </td>
                  <td className="pa-table__row-action">
                    <div style={{ display: 'flex', gap: 2 }}>
                      <button className="pa-icon-btn pa-icon-btn--sm" aria-label="Editar"
                        onClick={e => { e.stopPropagation(); setEditTarget(row); setDialogOpen(true) }}>
                        <Pencil size={14} />
                      </button>
                      <button className="pa-icon-btn pa-icon-btn--sm" aria-label="Eliminar"
                        onClick={e => { e.stopPropagation(); setDeleteTarget(row) }}>
                        <Trash2 size={14} />
                      </button>
                      <Link href={'/dashboard/campanas/' + row.id} onClick={e => e.stopPropagation()} style={{ display: 'inline-flex' }}>
                        <button className="pa-icon-btn pa-icon-btn--sm" aria-label="Ver detalle">
                          <ChevronRight size={15} />
                        </button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </Card>

      <CampaignDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditTarget(null) }}
        campaign={editTarget}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Eliminar campaña"
        description={`"${deleteTarget?.name}" se eliminará permanentemente. Esta acción no se puede deshacer.`}
      />
    </div>
  )
}

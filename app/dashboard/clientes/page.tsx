'use client'
import { useState, useMemo } from 'react'
import { Plus, Search, Building2, BadgeCheck, Megaphone, ChartColumnBig } from 'lucide-react'
import { Card } from '@/components/ds/card'
import { Badge } from '@/components/ds/badge'
import { Avatar } from '@/components/ds/avatar'
import { EmptyState } from '@/components/ds/empty-state'
import { useClients } from '@/lib/api/hooks'
import { ClientDialog } from '@/components/client-dialog'
import type { Client } from '@/lib/api/types'

function sinceLabel(created_at: string): string {
  const d = new Date(created_at)
  return d.toLocaleDateString('es', { month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export default function ClientesPage() {
  const { data: apiClients, isLoading } = useClients()
  const allClients = apiClients ?? []

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Client | null>(null)

  const clients = useMemo(() => {
    let filtered = allClients
    if (statusFilter === 'active') filtered = filtered.filter(c => c.active)
    if (statusFilter === 'inactive') filtered = filtered.filter(c => !c.active)
    if (search.trim()) {
      const q = search.toLowerCase()
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(q) || c.industry?.toLowerCase().includes(q)
      )
    }
    return filtered
  }, [allClients, search, statusFilter])

  const activeCount  = allClients.filter(c => c.active).length
  const totalCampaigns = allClients.reduce((s, c) => s + c.total_campaigns, 0)
  const totalAirings = allClients.reduce((s, c) => s + (c.total_airings ?? 0), 0)

  return (
    <div className="pa-screen">
      <div className="pa-pagehead">
        <div>
          <h1 className="pa-pagehead__title">Clientes</h1>
          <p className="pa-pagehead__sub">Gestiona las cuentas y campañas de tus anunciantes.</p>
        </div>
        <div className="pa-pagehead__actions">
          <button className="pa-btn pa-btn--accent" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => { setEditTarget(null); setDialogOpen(true) }}>
            <Plus size={15} /> Nuevo cliente
          </button>
        </div>
      </div>

      <div className="pa-kpigrid">
        {[
          { label: 'Clientes activos',  value: activeCount,                        icon: Building2      },
          { label: 'Campañas totales',  value: totalCampaigns,                     icon: Megaphone      },
          { label: 'Emisiones totales', value: totalAirings.toLocaleString('es'),  icon: BadgeCheck     },
          { label: 'Reportes generados',value: 12,                                 icon: ChartColumnBig },
        ].map(k => {
          const Icon = k.icon
          return (
            <div key={k.label} className="pa-kpi">
              <div className="pa-kpi__head">
                <span className="pa-kpi__label">{k.label}</span>
                <span className="pa-kpi__icon"><Icon size={15} /></span>
              </div>
              <div className="pa-kpi__value" style={{ fontSize: 28 }}>{k.value}</div>
            </div>
          )
        })}
      </div>

      <Card flush>
        <div className="pa-filterbar">
          <div className="pa-filterbar__search">
            <Search size={15} />
            <input placeholder="Buscar clientes…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="pa-btn pa-btn--secondary pa-btn--sm" style={{ cursor: 'pointer', paddingLeft: 10 }}
            value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>{clients.length} clientes</span>
        </div>

        {isLoading ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
            Cargando clientes…
          </div>
        ) : clients.length === 0 ? (
          <EmptyState
            icon={Building2}
            title={search || statusFilter ? 'Sin resultados' : 'No hay clientes'}
            description={search || statusFilter ? 'Prueba con otro filtro o término de búsqueda.' : 'Crea tu primer cliente para empezar a asociar campañas.'}
            action={!search && !statusFilter ? { label: 'Nuevo cliente', onClick: () => { setEditTarget(null); setDialogOpen(true) } } : undefined}
          />
        ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-4)', padding: 'var(--space-4)' }}>
          {clients.map(c => (
            <div key={c.id}
              onClick={() => { setEditTarget(c); setDialogOpen(true) }}
              style={{
                background: 'var(--surface-2)', border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)', padding: 16, cursor: 'pointer',
                transition: 'var(--transition-control)', display: 'flex', flexDirection: 'column', gap: 12,
              }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar name={c.name} size={38} shape="square" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>{c.name}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>{c.industry ?? '—'}</div>
                  </div>
                </div>
                <Badge tone={c.active ? 'success' : 'neutral'} dot={c.active}>
                  {c.active ? 'Activo' : 'Inactivo'}
                </Badge>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                {[
                  { label: 'Campañas',  value: c.total_campaigns },
                  { label: 'Emisiones', value: (c.total_airings ?? 0).toLocaleString('es') },
                  { label: 'Desde',     value: sinceLabel(c.created_at) },
                ].map(s => (
                  <div key={s.label} style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: 'var(--text-base)', color: 'var(--text-strong)' }}>{s.value}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 2 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        )}
      </Card>

      <ClientDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditTarget(null) }}
        client={editTarget}
      />
    </div>
  )
}

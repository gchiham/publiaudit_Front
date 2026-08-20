'use client'
import { CreditCard, Download, CheckCircle2, ChevronRight, Zap, Sparkles } from 'lucide-react'
import { Card } from '@/components/ds/card'
import { Badge } from '@/components/ds/badge'
import { usePlan } from '@/lib/api/hooks'

const INVOICES = [
  { id: 'INV-2026-006', date: '01 Jun 2026', amount: 4800, status: 'paid'    as const, pdf: '#' },
  { id: 'INV-2026-005', date: '01 May 2026', amount: 4800, status: 'paid'    as const, pdf: '#' },
  { id: 'INV-2026-004', date: '01 Abr 2026', amount: 4800, status: 'paid'    as const, pdf: '#' },
  { id: 'INV-2026-003', date: '01 Mar 2026', amount: 3600, status: 'paid'    as const, pdf: '#' },
  { id: 'INV-2026-002', date: '01 Feb 2026', amount: 3600, status: 'paid'    as const, pdf: '#' },
  { id: 'INV-2026-001', date: '01 Ene 2026', amount: 3600, status: 'paid'    as const, pdf: '#' },
]

const FEATURES = [
  'Monitoreo 24/7 en radio, TV y streaming',
  'Hasta 20 campañas simultáneas',
  'Reportes ilimitados',
  'Exportación en PDF, XLSX y CSV',
  'Acceso API (10 000 calls/mes)',
  'Soporte prioritario',
]

export default function FacturacionPage() {
  const { data: plan } = usePlan()
  const nextDate = '01 Jul 2026'
  const planName = plan?.display_name ?? 'Agencia Pro'
  const mrr = plan?.price_monthly ?? 4800

  return (
    <div className="pa-screen">
      <div className="pa-pagehead">
        <div>
          <h1 className="pa-pagehead__title">Facturación</h1>
          <p className="pa-pagehead__sub">Plan activo, métodos de pago y historial de facturas.</p>
        </div>
      </div>

      <div className="pa-dash-2col">
        {/* Current plan */}
        <Card title="Plan actual">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: 'var(--text-strong)', letterSpacing: '-0.02em' }}>{planName}</span>
                  <Badge tone="success" dot>Activo</Badge>
                </div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  Próxima renovación: <strong style={{ color: 'var(--text-primary)' }}>{nextDate}</strong>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--text-strong)', letterSpacing: '-0.02em' }}>
                  ${mrr.toLocaleString('es')}
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>USD / mes</div>
              </div>
            </div>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {FEATURES.map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  <CheckCircle2 size={14} style={{ color: 'var(--success-fg)', flexShrink: 0 }} />
                  {f}
                </li>
              ))}
            </ul>

            <div style={{ padding: '10px 14px', background: 'var(--info-bg)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-xs)', color: 'var(--info-fg)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={12} /> La gestión de planes y pagos estará disponible próximamente. Contacta soporte para cambios.
            </div>
          </div>
        </Card>

        {/* Payment method */}
        <Card title="Método de pago">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: 14,
              background: 'var(--surface-2)', border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-lg)',
            }}>
              <div style={{ width: 44, height: 30, background: 'var(--neutral-700)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <CreditCard size={18} style={{ color: 'var(--neutral-300)' }} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>Visa terminada en 4242</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>Vence 12/2028</div>
              </div>
              <span style={{ marginLeft: 'auto' }}><Badge tone="success">Principal</Badge></span>
            </div>
            <button className="pa-btn pa-btn--secondary pa-btn--sm" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CreditCard size={13} /> Cambiar tarjeta
            </button>
          </div>
        </Card>
      </div>

      {/* Invoice history */}
      <Card title="Historial de facturas" flush>
        <div className="pa-table-wrap">
          <table className="pa-table">
            <thead>
              <tr>
                <th>Factura</th>
                <th>Fecha</th>
                <th className="pa-num">Importe</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {INVOICES.map(inv => (
                <tr key={inv.id}>
                  <td><span className="pa-mono" style={{ fontSize: 12 }}>{inv.id}</span></td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>{inv.date}</td>
                  <td className="pa-num">
                    <span className="pa-mono" style={{ fontWeight: 600, color: 'var(--text-strong)' }}>${inv.amount.toLocaleString('es')} USD</span>
                  </td>
                  <td><Badge tone="success">Pagada</Badge></td>
                  <td className="pa-table__row-action">
                    <button className="pa-icon-btn pa-icon-btn--sm" aria-label="Descargar PDF" title="Descargar PDF">
                      <Download size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

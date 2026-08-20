'use client'
import { useState } from 'react'
import { X, Copy, Check, Globe, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@clerk/nextjs'
import { useSWRConfig } from 'swr'
import { useCampaigns } from '@/lib/api/hooks'
import { createReport } from '@/lib/api/mutations'
import type { CreateReportOutput, ReportVisibility } from '@/lib/api/types'

interface Props {
  open: boolean
  onClose: () => void
}

const EXPIRY_OPTIONS: [number | null, string][] = [
  [null, 'Sin expiración'],
  [30, '30 días'],
  [90, '90 días'],
  [365, '1 año'],
]

const EMPTY_FORM = {
  title: '',
  campaignId: '',
  dateFrom: '',
  dateTo: '',
  expiresInDays: null as number | null,
  visibility: 'public' as ReportVisibility,
}

export function ReportDialog({ open, onClose }: Props) {
  const { getToken } = useAuth()
  const { mutate } = useSWRConfig()
  const { data: campaigns } = useCampaigns()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [result, setResult] = useState<CreateReportOutput | null>(null)
  const [copied, setCopied] = useState(false)

  function set<K extends keyof typeof EMPTY_FORM>(key: K, value: typeof EMPTY_FORM[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function close() {
    setForm(EMPTY_FORM)
    setResult(null)
    setCopied(false)
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) { toast.error('El título es obligatorio'); return }
    if (!form.campaignId) { toast.error('Selecciona una campaña'); return }

    setSaving(true)
    try {
      const created = await createReport({
        title: form.title.trim(),
        campaign_ids: [form.campaignId],
        date_from: form.dateFrom || undefined,
        date_to: form.dateTo || undefined,
        expires_in_days: form.expiresInDays,
        visibility: form.visibility,
      }, getToken)
      mutate((key: unknown) => typeof key === 'string' && key.includes('/api/reports'))
      setResult(created)
      toast.success('Reporte público creado')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al crear el reporte')
    } finally {
      setSaving(false)
    }
  }

  function copyUrl() {
    if (!result) return
    navigator.clipboard.writeText(result.url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (!open) return null

  return (
    <div className="pa-overlay" onClick={close}>
      <div className="pa-dialog" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="rdlg-title">
        <div className="pa-dialog__header">
          <h2 id="rdlg-title" className="pa-dialog__title">
            {result ? 'Reporte listo para compartir' : 'Nuevo reporte público'}
          </h2>
          <button className="pa-icon-btn pa-icon-btn--sm" onClick={close} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        {result ? (
          <div className="pa-dialog__body">
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
              Comparte este link con tu cliente — no necesita cuenta ni login para verlo.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input className="pa-input" readOnly value={result.url} style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }} />
              <button type="button" className="pa-icon-btn" aria-label="Copiar URL" title="Copiar URL" onClick={copyUrl}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '12px 0' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`data:image/png;base64,${result.qr_base64}`}
                alt={`Código QR del reporte ${result.ref}`}
                width={160}
                height={160}
                style={{ borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}
              />
              <span className="pa-mono" style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{result.ref}</span>
            </div>

            <div className="pa-dialog__footer">
              <button type="button" className="pa-btn pa-btn--accent" onClick={close}>Listo</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pa-dialog__body">
            <div className="pa-field">
              <label className="pa-field__label" htmlFor="r-title">Título</label>
              <input id="r-title" className="pa-input" value={form.title}
                onChange={e => set('title', e.target.value)}
                placeholder="Ej: Verano 2026 — Verificación de emisión" required />
            </div>

            <div className="pa-field">
              <label className="pa-field__label" htmlFor="r-campaign">Campaña</label>
              <select id="r-campaign" className="pa-input" value={form.campaignId}
                onChange={e => set('campaignId', e.target.value)} required>
                <option value="">Seleccionar campaña…</option>
                {(campaigns ?? []).map(c => (
                  <option key={c.id} value={c.id}>{c.name} — {c.client_name}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="pa-field">
                <label className="pa-field__label" htmlFor="r-from">Desde (opcional)</label>
                <input id="r-from" type="date" className="pa-input" value={form.dateFrom}
                  onChange={e => set('dateFrom', e.target.value)} />
              </div>
              <div className="pa-field">
                <label className="pa-field__label" htmlFor="r-to">Hasta (opcional)</label>
                <input id="r-to" type="date" className="pa-input" value={form.dateTo}
                  onChange={e => set('dateTo', e.target.value)} />
              </div>
            </div>

            <div className="pa-field">
              <label className="pa-field__label">Expira en</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {EXPIRY_OPTIONS.map(([val, label]) => (
                  <button key={label} type="button"
                    className={`pa-btn pa-btn--sm ${form.expiresInDays === val ? 'pa-btn--accent' : 'pa-btn--secondary'}`}
                    onClick={() => set('expiresInDays', val)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pa-field">
              <label className="pa-field__label">Visibilidad</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {([['public', 'Público', Globe], ['private', 'Privado', Lock]] as [ReportVisibility, string, typeof Globe][]).map(([val, label, Icon]) => (
                  <button key={val} type="button"
                    className={`pa-btn pa-btn--sm ${form.visibility === val ? 'pa-btn--accent' : 'pa-btn--secondary'}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    onClick={() => set('visibility', val)}>
                    <Icon size={13} /> {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pa-dialog__footer">
              <button type="button" className="pa-btn pa-btn--secondary" onClick={close}>
                Cancelar
              </button>
              <button type="submit" className="pa-btn pa-btn--accent" disabled={saving}>
                {saving ? 'Creando…' : 'Crear reporte'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

'use client'
import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@clerk/nextjs'
import { useSWRConfig } from 'swr'
import { useClients } from '@/lib/api/hooks'
import { createCampaign, updateCampaign } from '@/lib/api/mutations'
import type { Campaign, CreateCampaignInput, CampaignType } from '@/lib/api/types'

interface Props {
  open: boolean
  onClose: () => void
  campaign?: Campaign | null
}

const EMPTY: CreateCampaignInput = {
  client_id: '',
  name: '',
  description: '',
  campaign_type: 'ongoing',
  start_date: '',
  end_date: '',
}

export function CampaignDialog({ open, onClose, campaign }: Props) {
  const { getToken } = useAuth()
  const { mutate } = useSWRConfig()
  const { data: clients } = useClients()
  const [saving, setSaving] = useState(false)

  const isEdit = !!campaign

  const [form, setForm] = useState<CreateCampaignInput>(EMPTY)

  useEffect(() => {
    if (campaign) {
      setForm({
        client_id: campaign.client_id ?? '',
        name: campaign.name,
        description: campaign.description ?? '',
        campaign_type: campaign.campaign_type,
        start_date: campaign.start_date ?? '',
        end_date: campaign.end_date ?? '',
      })
    } else {
      setForm(EMPTY)
    }
  }, [campaign])

  function set<K extends keyof CreateCampaignInput>(key: K, value: CreateCampaignInput[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('El nombre es obligatorio'); return }
    if (!form.client_id) { toast.error('Selecciona un cliente'); return }

    setSaving(true)
    try {
      if (isEdit && campaign) {
        await updateCampaign(campaign.id, {
          name: form.name,
          description: form.description,
          campaign_type: form.campaign_type,
          start_date: form.start_date || undefined,
          end_date: form.end_date || undefined,
        }, getToken)
        toast.success('Campaña actualizada')
      } else {
        const input = { ...form }
        if (!input.start_date) delete (input as any).start_date
        if (!input.end_date) delete (input as any).end_date
        await createCampaign(input, getToken)
        toast.success('Campaña creada')
      }
      mutate((key: unknown) => typeof key === 'string' && key.includes('/api/campaigns'))
      onClose()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al guardar la campaña')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="pa-overlay" onClick={onClose}>
      <div className="pa-dialog" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="dlg-title">
        <div className="pa-dialog__header">
          <h2 id="dlg-title" className="pa-dialog__title">
            {isEdit ? 'Editar campaña' : 'Nueva campaña'}
          </h2>
          <button className="pa-icon-btn pa-icon-btn--sm" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pa-dialog__body">
          <div className="pa-field">
            <label className="pa-field__label" htmlFor="c-name">Nombre de la campaña</label>
            <input id="c-name" className="pa-input" value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="Ej: Q3 Radio Nacional" required />
          </div>

          <div className="pa-field">
            <label className="pa-field__label" htmlFor="c-client">Cliente</label>
            <select id="c-client" className="pa-input" value={form.client_id}
              onChange={e => set('client_id', e.target.value)} required>
              <option value="">Seleccionar cliente…</option>
              {(clients ?? []).map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="pa-field">
            <label className="pa-field__label" htmlFor="c-desc">Descripción (opcional)</label>
            <textarea id="c-desc" className="pa-input" rows={2} value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Objetivo o notas de la campaña" />
          </div>

          <div className="pa-field">
            <label className="pa-field__label">Tipo de campaña</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {([['ongoing', 'Continua'], ['scheduled', 'Programada']] as [CampaignType, string][]).map(([val, label]) => (
                <button key={val} type="button"
                  className={`pa-btn pa-btn--sm ${form.campaign_type === val ? 'pa-btn--accent' : 'pa-btn--secondary'}`}
                  onClick={() => set('campaign_type', val)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {form.campaign_type === 'scheduled' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="pa-field">
                <label className="pa-field__label" htmlFor="c-start">Fecha inicio</label>
                <input id="c-start" type="date" className="pa-input" value={form.start_date}
                  onChange={e => set('start_date', e.target.value)} />
              </div>
              <div className="pa-field">
                <label className="pa-field__label" htmlFor="c-end">Fecha fin</label>
                <input id="c-end" type="date" className="pa-input" value={form.end_date ?? ''}
                  onChange={e => set('end_date', e.target.value)} />
              </div>
            </div>
          )}

          <div className="pa-dialog__footer">
            <button type="button" className="pa-btn pa-btn--secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="pa-btn pa-btn--accent" disabled={saving}>
              {saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear campaña'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

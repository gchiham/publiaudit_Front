'use client'
import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@clerk/nextjs'
import { useSWRConfig } from 'swr'
import { createAd, updateAd, deleteAd } from '@/lib/api/mutations'
import type { Ad, CreateAdInput } from '@/lib/api/types'

interface Props {
  open: boolean
  onClose: () => void
  campaignId: string
  ad?: Ad | null
}

const EMPTY: CreateAdInput = {
  name: '',
  description: '',
  duration_seconds: 30,
}

export function AdDialog({ open, onClose, campaignId, ad }: Props) {
  const { getToken } = useAuth()
  const { mutate } = useSWRConfig()
  const [saving, setSaving] = useState(false)
  const isEdit = !!ad

  const [form, setForm] = useState<CreateAdInput>(EMPTY)

  useEffect(() => {
    if (ad) {
      setForm({
        name: ad.name,
        description: ad.description ?? '',
        duration_seconds: ad.duration_seconds,
      })
    } else {
      setForm(EMPTY)
    }
  }, [ad])

  function set<K extends keyof CreateAdInput>(key: K, value: CreateAdInput[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('El nombre es obligatorio'); return }
    if (form.duration_seconds <= 0) { toast.error('La duración debe ser mayor a 0'); return }

    setSaving(true)
    try {
      if (isEdit && ad) {
        await updateAd(campaignId, ad.id, {
          name: form.name,
          description: form.description,
          duration_seconds: form.duration_seconds,
        }, getToken)
        toast.success('Anuncio actualizado')
      } else {
        await createAd(campaignId, form, getToken)
        toast.success('Anuncio creado')
      }
      mutate((key: unknown) => typeof key === 'string' && key.includes('/api/campaigns'))
      onClose()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al guardar el anuncio')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!ad) return
    setSaving(true)
    try {
      await deleteAd(campaignId, ad.id, getToken)
      toast.success(`"${ad.name}" eliminado`)
      mutate((key: unknown) => typeof key === 'string' && key.includes('/api/campaigns'))
      onClose()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al eliminar')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="pa-overlay" onClick={onClose}>
      <div className="pa-dialog" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="ad-dlg-title">
        <div className="pa-dialog__header">
          <h2 id="ad-dlg-title" className="pa-dialog__title">
            {isEdit ? 'Editar anuncio' : 'Nuevo anuncio'}
          </h2>
          <button className="pa-icon-btn pa-icon-btn--sm" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pa-dialog__body">
          <div className="pa-field">
            <label className="pa-field__label" htmlFor="ad-name">Nombre del anuncio</label>
            <input id="ad-name" className="pa-input" value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder='Ej: "Spot Radio 30s"' required />
          </div>

          <div className="pa-field">
            <label className="pa-field__label" htmlFor="ad-desc">Descripción (opcional)</label>
            <textarea id="ad-desc" className="pa-input" rows={2} value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Notas del anuncio" />
          </div>

          <div className="pa-field">
            <label className="pa-field__label" htmlFor="ad-dur">Duración (segundos)</label>
            <input id="ad-dur" type="number" className="pa-input" min={1} max={300}
              value={form.duration_seconds}
              onChange={e => set('duration_seconds', Number(e.target.value))} required />
          </div>

          <div className="pa-dialog__footer">
            {isEdit && (
              <button type="button" className="pa-btn pa-btn--danger pa-btn--sm" onClick={handleDelete}
                disabled={saving} style={{ marginRight: 'auto' }}>
                Eliminar
              </button>
            )}
            <button type="button" className="pa-btn pa-btn--secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="pa-btn pa-btn--accent" disabled={saving}>
              {saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear anuncio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

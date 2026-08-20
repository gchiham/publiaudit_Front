'use client'
import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@clerk/nextjs'
import { useSWRConfig } from 'swr'
import { createClient, updateClient } from '@/lib/api/mutations'
import type { Client, CreateClientInput } from '@/lib/api/types'

interface Props {
  open: boolean
  onClose: () => void
  client?: Client | null
}

const EMPTY: CreateClientInput = { name: '', industry: '', country: 'HN' }

export function ClientDialog({ open, onClose, client }: Props) {
  const { getToken } = useAuth()
  const { mutate } = useSWRConfig()
  const [saving, setSaving] = useState(false)
  const isEdit = !!client

  const [form, setForm] = useState<CreateClientInput>(EMPTY)

  useEffect(() => {
    if (client) {
      setForm({ name: client.name, industry: client.industry ?? '', country: client.country })
    } else {
      setForm(EMPTY)
    }
  }, [client])

  function set<K extends keyof CreateClientInput>(key: K, value: CreateClientInput[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('El nombre es obligatorio'); return }

    setSaving(true)
    try {
      if (isEdit && client) {
        await updateClient(client.id, { name: form.name, industry: form.industry, country: form.country }, getToken)
        toast.success('Cliente actualizado')
      } else {
        await createClient(form, getToken)
        toast.success('Cliente creado')
      }
      mutate((key: unknown) => typeof key === 'string' && key.includes('/api/clients'))
      onClose()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="pa-overlay" onClick={onClose}>
      <div className="pa-dialog" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="client-dlg-title">
        <div className="pa-dialog__header">
          <h2 id="client-dlg-title" className="pa-dialog__title">
            {isEdit ? 'Editar cliente' : 'Nuevo cliente'}
          </h2>
          <button className="pa-icon-btn pa-icon-btn--sm" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pa-dialog__body">
          <div className="pa-field">
            <label className="pa-field__label" htmlFor="cl-name">Nombre</label>
            <input id="cl-name" className="pa-input" value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="Ej: Bebidas del Norte" required />
          </div>

          <div className="pa-field">
            <label className="pa-field__label" htmlFor="cl-industry">Industria (opcional)</label>
            <input id="cl-industry" className="pa-input" value={form.industry}
              onChange={e => set('industry', e.target.value)}
              placeholder="Ej: Consumo masivo" />
          </div>

          <div className="pa-field">
            <label className="pa-field__label" htmlFor="cl-country">País</label>
            <select id="cl-country" className="pa-input" value={form.country}
              onChange={e => set('country', e.target.value)}>
              <option value="HN">Honduras</option>
              <option value="GT">Guatemala</option>
              <option value="SV">El Salvador</option>
              <option value="NI">Nicaragua</option>
              <option value="CR">Costa Rica</option>
              <option value="PA">Panamá</option>
              <option value="MX">México</option>
            </select>
          </div>

          <div className="pa-dialog__footer">
            <button type="button" className="pa-btn pa-btn--secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="pa-btn pa-btn--accent" disabled={saving}>
              {saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

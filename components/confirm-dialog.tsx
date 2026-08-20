'use client'
import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'

interface Props {
  open: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
  title: string
  description: string
  confirmLabel?: string
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Eliminar' }: Props) {
  const [loading, setLoading] = useState(false)

  async function handleConfirm() {
    setLoading(true)
    try {
      await onConfirm()
      onClose()
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="pa-overlay" onClick={onClose}>
      <div className="pa-dialog pa-dialog--sm" onClick={e => e.stopPropagation()} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <div className="pa-dialog__body" style={{ textAlign: 'center', padding: '28px 24px' }}>
          <div style={{ display: 'inline-flex', padding: 12, borderRadius: '50%', background: 'var(--danger-soft)', marginBottom: 14 }}>
            <AlertTriangle size={24} style={{ color: 'var(--danger-fg)' }} />
          </div>
          <h2 id="confirm-title" style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-strong)', margin: '0 0 6px' }}>
            {title}
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', margin: '0 0 20px' }}>
            {description}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button className="pa-btn pa-btn--secondary" onClick={onClose} disabled={loading}>
              Cancelar
            </button>
            <button className="pa-btn pa-btn--danger" onClick={handleConfirm} disabled={loading}>
              {loading ? 'Eliminando…' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

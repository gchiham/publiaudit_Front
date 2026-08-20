'use client'
import React from 'react'
import { CheckCircle2, Loader, AlertCircle, Clock } from 'lucide-react'
import type { KpisResponse } from '@/lib/api/types'

interface AnalysisStatusProps {
  compact?: boolean
  kpis?: KpisResponse | null
  isLoading?: boolean
}

/** "Hoy 14:30" si el análisis corrió hoy (hora Honduras), si no "12 jun, 14:30". */
function formatAnalysisTime(iso: string): string {
  const d = new Date(iso)
  const tz = 'America/Tegucigalpa'
  const time = d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', timeZone: tz })
  const isToday = d.toLocaleDateString('es', { timeZone: tz }) === new Date().toLocaleDateString('es', { timeZone: tz })
  if (isToday) return `Hoy ${time}`
  return `${d.toLocaleDateString('es', { day: '2-digit', month: 'short', timeZone: tz })}, ${time}`
}

export function AnalysisStatus({ compact = false, kpis, isLoading = false }: AnalysisStatusProps) {
  if (isLoading) {
    return (
      <div className="pa-analysis">
        <span className="pa-analysis__spin"><Loader size={compact ? 13 : 14} /></span>
        <div className="pa-analysis__text">
          <span className="pa-analysis__label">Último análisis</span>
          <span className="pa-analysis__title">Cargando…</span>
        </div>
      </div>
    )
  }

  const ua = kpis?.ultimo_analisis

  if (!ua) {
    return (
      <div className="pa-analysis">
        <span style={{ color: 'var(--text-tertiary)', display: 'inline-flex' }}><Clock size={compact ? 13 : 15} /></span>
        <div className="pa-analysis__text">
          <span className="pa-analysis__label">Último análisis</span>
          <span className="pa-analysis__title">Sin registros</span>
        </div>
      </div>
    )
  }

  if (ua.status === 'running') {
    return (
      <div className="pa-analysis pa-analysis--progress">
        <span className="pa-analysis__spin"><Loader size={compact ? 13 : 14} /></span>
        <div className="pa-analysis__text">
          <span className="pa-analysis__label">Análisis</span>
          <span className="pa-analysis__title">En proceso...</span>
          {!compact && <span className="pa-analysis__sub">{ua.files_done ?? 0}/{ua.total_files ?? 0} archivos</span>}
        </div>
      </div>
    )
  }

  const timeStr = ua.t2_started ? formatAnalysisTime(ua.t2_started) : null

  if (ua.status === 'failed') {
    return (
      <div className="pa-analysis">
        <span style={{ color: 'var(--danger-fg)', display: 'inline-flex' }}><AlertCircle size={compact ? 13 : 15} /></span>
        <div className="pa-analysis__text">
          <span className="pa-analysis__label">Último análisis</span>
          <span className="pa-analysis__title" style={{ color: 'var(--danger-fg)' }}>
            {timeStr ? `Error — ${timeStr}` : 'Error'}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="pa-analysis">
      <span className="pa-analysis__ico"><CheckCircle2 size={compact ? 13 : 15} /></span>
      <div className="pa-analysis__text">
        <span className="pa-analysis__label">Último análisis</span>
        <span className="pa-analysis__title">{timeStr ?? 'Completado'}</span>
      </div>
    </div>
  )
}

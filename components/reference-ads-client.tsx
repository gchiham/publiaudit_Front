'use client'

import React, { useState, useEffect, useTransition, useRef } from 'react'
import {
  Upload, Trash2, CheckCircle2, Clock, AlertCircle, Loader2, Music,
  ChevronDown, ChevronRight, Play, BarChart2, Calendar, Mic2,
  Radio, ShieldCheck, TrendingUp,
} from 'lucide-react'
import { ReferenceAd } from '@/lib/supabase'
import { cn } from '@/lib/utils'

/* ── Status badge ──────────────────────────────────────────── */

const STATUS_CONFIG = {
  pending:    { label: 'En cola',    color: 'bg-amber-100 text-amber-700',  icon: Clock },
  processing: { label: 'Procesando', color: 'bg-blue-100 text-blue-700',    icon: Loader2 },
  ready:      { label: 'Listo',      color: 'bg-green-100 text-green-700',  icon: CheckCircle2 },
  error:      { label: 'Error',      color: 'bg-red-100 text-red-700',      icon: AlertCircle },
} as const

function StatusBadge({ status }: { status: ReferenceAd['fingerprint_status'] }) {
  const cfg = STATUS_CONFIG[status]
  const Icon = cfg.icon
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold', cfg.color)}>
      <Icon className={cn('w-3.5 h-3.5', status === 'processing' && 'animate-spin')} />
      {cfg.label}
    </span>
  )
}

/* ── Formatters ─────────────────────────────────────────────── */

function fmtDuration(s: number | null): string {
  if (!s) return '—'
  const m = Math.floor(s / 60)
  const sec = Math.round(s % 60)
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`
}

function fmtLocalTime(iso: string | null, fallback: string): string {
  if (!iso) return fallback
  return new Date(iso).toLocaleString('es-HN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }) + ' HN'
}

function fmtShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-HN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

/* ── Types ──────────────────────────────────────────────────── */

type Detection = {
  id: string
  detected_at: string
  detected_at_local: string | null
  fingerprint_score: number | null
  evidence_clip_url: string | null
  sources: { name: string } | null
}

/* ── Detail panel ───────────────────────────────────────────── */

function DetailPanel({ id, name }: { id: string; name: string }) {
  const [loading, setLoading] = useState(true)
  const [ad, setAd] = useState<ReferenceAd | null>(null)
  const [detections, setDetections] = useState<Detection[]>([])

  useEffect(() => {
    fetch(`/api/ads/${id}`)
      .then(r => r.json())
      .then(data => { setAd(data.ad); setDetections(data.detections ?? []) })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10 text-slate-400 bg-slate-50">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Cargando detalle...
      </div>
    )
  }

  const channels = [...new Set(detections.map(d => d.sources?.name).filter(Boolean))]
  const maxScore = detections.reduce((m, d) => Math.max(m, d.fingerprint_score ?? 0), 0)
  const hasEvidence = detections.some(d => d.evidence_clip_url)

  return (
    <div className="bg-slate-50 border-t border-slate-200 p-6 space-y-6">

      {/* ── KPI strip ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Detecciones totales */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
          <p className="text-3xl font-black text-blue-600">{detections.length}</p>
          <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wide">
            {detections.length === 1 ? 'Detección' : 'Detecciones'}
          </p>
        </div>

        {/* Canales */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
          <p className="text-3xl font-black text-violet-600">{channels.length}</p>
          <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wide">
            {channels.length === 1 ? 'Canal' : 'Canales'}
          </p>
        </div>

        {/* Score máximo */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
          <p className="text-3xl font-black text-emerald-600">
            {maxScore > 0 ? maxScore.toLocaleString() : '—'}
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wide">Score máx.</p>
        </div>

        {/* Duración */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
          <p className="text-3xl font-black text-amber-600">{fmtDuration(ad?.duration_seconds ?? null)}</p>
          <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wide">Duración</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* ── Columna izquierda: info + reproductor ────────────── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Info de la huella */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Datos de la huella</p>

            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-500"><Mic2 className="w-4 h-4" /> Duración</span>
              <span className="font-semibold text-slate-800">{fmtDuration(ad?.duration_seconds ?? null)}</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-500"><Calendar className="w-4 h-4" /> Registrado</span>
              <span className="font-semibold text-slate-800 text-xs">{ad?.created_at ? fmtShortDate(ad.created_at) : '—'}</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-500"><Radio className="w-4 h-4" /> Canales activos</span>
              <span className="font-semibold text-slate-800">
                {channels.length > 0 ? channels.join(', ') : 'Ninguno aún'}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-500"><ShieldCheck className="w-4 h-4" /> Evidencias</span>
              <span className={cn('font-semibold', hasEvidence ? 'text-emerald-600' : 'text-slate-400')}>
                {hasEvidence ? `${detections.filter(d => d.evidence_clip_url).length} clips` : 'Sin evidencia aún'}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-500"><TrendingUp className="w-4 h-4" /> Score promedio</span>
              <span className="font-semibold text-slate-800">
                {detections.length > 0
                  ? Math.round(detections.reduce((s, d) => s + (d.fingerprint_score ?? 0), 0) / detections.length).toLocaleString()
                  : '—'}
              </span>
            </div>
          </div>

          {/* Reproductor */}
          {ad?.audio_url && (
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Escuchar huella de referencia</p>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4 text-blue-600 ml-0.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{name}</p>
                  <p className="text-xs text-slate-400">{fmtDuration(ad.duration_seconds)}</p>
                </div>
              </div>
              <audio controls src={ad.audio_url} className="w-full h-8" style={{ accentColor: '#2563eb' }}>
                Tu navegador no soporta el reproductor de audio.
              </audio>
            </div>
          )}
        </div>

        {/* ── Columna derecha: historial de emisiones ──────────── */}
        <div className="lg:col-span-3">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
            Historial de emisiones al aire
          </p>

          {detections.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center py-14 text-center px-6">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <BarChart2 className="w-6 h-6 text-slate-300" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Sin emisiones registradas</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Esta huella se detectará automáticamente cada vez que el anuncio salga al aire en los canales monitoreados.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  {detections.length} emisión{detections.length !== 1 ? 'es' : ''} registrada{detections.length !== 1 ? 's' : ''}
                </span>
                <span className="text-xs text-slate-400">Hora exacta en Honduras (HN)</span>
              </div>

              <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
                {detections.map((det, idx) => {
                  const score = det.fingerprint_score ?? 0
                  const isHighScore = score >= 1000
                  const localTime = fmtLocalTime(det.detected_at_local, det.detected_at)

                  return (
                    <div key={det.id} className="px-4 py-3.5 hover:bg-slate-50 transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        {/* Número + tiempo */}
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 tabular-nums">{localTime}</p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {det.sources?.name ?? 'Canal desconocido'}
                            </p>
                          </div>
                        </div>

                        {/* Score + evidencia */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={cn(
                            'text-xs font-bold px-2 py-0.5 rounded-lg tabular-nums',
                            isHighScore
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-blue-100 text-blue-700',
                          )}>
                            {score.toLocaleString()} pts
                          </span>

                          {det.evidence_clip_url ? (
                            <a
                              href={det.evidence_clip_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={e => e.stopPropagation()}
                              title="Escuchar clip de evidencia (5s antes + 5s después)"
                              className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg px-2 py-0.5 transition-colors"
                            >
                              <Play className="w-3 h-3" /> Evidencia
                            </a>
                          ) : (
                            <span className="text-xs text-slate-300 px-2 py-0.5">Sin clip</span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Nota explicativa sobre el score */}
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            <span className="font-semibold text-slate-500">Score:</span> mide la certeza de la coincidencia.
            Cuanto mayor, más exacta la detección. Valores &gt;100 son confiables; &gt;1,000 son match perfecto.
          </p>
        </div>
      </div>
    </div>
  )
}

/* ── Upload form ─────────────────────────────────────────────── */

function UploadForm({ onClose, onAdded }: { onClose: () => void; onAdded: (ad: ReferenceAd) => void }) {
  const [uploading, setUploading] = useState(false)
  const [uploadPhase, setUploadPhase] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const advertiserRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    // Guardar referencia ANTES del primer await — React nulifica e.currentTarget después
    const formEl = e.currentTarget
    setError(null)

    const name = nameRef.current?.value?.trim() ?? ''
    const advertiser = advertiserRef.current?.value?.trim() ?? ''
    const file = fileRef.current?.files?.[0]

    if (!name) { setError('El nombre del anuncio es requerido'); return }
    if (!file) { setError('Selecciona un archivo de audio'); return }

    setUploading(true)
    try {
      // Fase 1: Obtener URL firmada del servidor
      setUploadPhase('Preparando subida…')
      const urlRes = await fetch('/api/ads/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, adName: name }),
      })
      const urlData = await urlRes.json()
      if (!urlRes.ok) {
        setError(urlData.error ?? 'Error al preparar la subida')
        return
      }

      const { signedUrl, storagePath } = urlData as {
        signedUrl: string
        storagePath: string
        publicUrl: string
      }

      // Fase 2: Subir el archivo directo a Supabase Storage (sin pasar por Next.js)
      setUploadPhase('Subiendo audio…')
      const contentType = file.type || 'audio/mpeg'
      const putRes = await fetch(signedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': contentType,
          'x-upsert': 'false',
        },
        body: file,
      })
      if (!putRes.ok) {
        const txt = await putRes.text().catch(() => putRes.statusText)
        setError(`Error al subir el archivo (${putRes.status}): ${txt}`)
        return
      }

      // Fase 3: Registrar en la base de datos
      setUploadPhase('Registrando huella…')
      const regRes = await fetch('/api/ads/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, advertiser, storagePath }),
      })
      const regData = await regRes.json()
      if (!regRes.ok) {
        setError(regData.error ?? 'Error al registrar el anuncio')
        return
      }

      onAdded(regData as ReferenceAd)
      formEl.reset()
      onClose()
    } catch (err) {
      setError('Error de red al subir el anuncio')
      console.error('[UploadForm]', err)
    } finally {
      setUploading(false)
      setUploadPhase(null)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
      <h3 className="font-semibold text-slate-800">Nueva huella de referencia</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Nombre del anuncio <span className="text-red-500">*</span>
          </label>
          <input
            ref={nameRef}
            name="name" required
            placeholder="Ej: Coca-Cola 30s verano 2026"
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Anunciante</label>
          <input
            ref={advertiserRef}
            name="advertiser"
            placeholder="Ej: Coca-Cola Honduras"
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Archivo de audio <span className="text-red-500">*</span>
        </label>
        <input
          ref={fileRef} name="audioFile" type="file" required
          accept="audio/mp3,audio/mpeg,audio/wav,audio/ogg,audio/x-m4a,audio/mp4"
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
        />
        <p className="text-xs text-slate-400 mt-1">MP3, WAV, OGG o M4A — máximo 50 MB</p>
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
      )}

      <div className="flex gap-3 items-center">
        <button
          type="submit" disabled={uploading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? (uploadPhase ?? 'Procesando…') : 'Registrar huella'}
        </button>
        <button
          type="button" onClick={onClose} disabled={uploading}
          className="text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors disabled:opacity-40"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}

/* ── Main component ──────────────────────────────────────────── */

export function ReferenceAdsClient({ initialItems }: { initialItems: ReferenceAd[] }) {
  const [items, setItems] = useState<ReferenceAd[]>(initialItems)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [isPending, startTransition] = useTransition()

  // Auto-refresh cuando hay items en proceso.
  // IMPORTANTE: usamos useRef para leer `items` sin ponerlo como dep del effect.
  // Si items estuviera en [deps], setItems() dentro del interval generaría una
  // nueva referencia → effect re-runs → nuevo interval → loop infinito a
  // velocidad de red en lugar de cada 10 s.
  const itemsRef = useRef(items)
  useEffect(() => { itemsRef.current = items }, [items])

  useEffect(() => {
    const intervalId = setInterval(async () => {
      const hasPending = itemsRef.current.some(
        i => i.fingerprint_status === 'pending' || i.fingerprint_status === 'processing',
      )
      if (!hasPending) {
        clearInterval(intervalId)
        return
      }
      const res = await fetch('/api/ads/list')
      if (res.ok) setItems(await res.json())
    }, 10_000)
    return () => clearInterval(intervalId)
  }, []) // deps vacíos: se inicia una sola vez, usa ref para leer items actuales

  function handleDelete(id: string) {
    startTransition(async () => {
      const res = await fetch(`/api/ads/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setItems(prev => prev.filter(i => i.id !== id))
        if (expandedId === id) setExpandedId(null)
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Biblioteca de huellas</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Haz clic en un anuncio para ver su detalle, historial de emisiones y evidencias.
          </p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
        >
          <Upload className="w-4 h-4" /> Subir anuncio
        </button>
      </div>

      {showForm && (
        <UploadForm
          onClose={() => setShowForm(false)}
          onAdded={ad => setItems(prev => [ad, ...prev])}
        />
      )}

      {/* Table */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
            <Music className="w-7 h-7 text-slate-400" />
          </div>
          <p className="text-slate-600 font-semibold">Sin huellas de referencia</p>
          <p className="text-slate-400 text-sm mt-1">
            Sube un audio para que el sistema lo detecte automáticamente.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="w-8 px-4 py-3" />
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Anuncio</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Anunciante</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Duración</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Estado</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Registrado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isExpanded = expandedId === item.id
                return (
                  <React.Fragment key={item.id}>
                    <tr
                      className={cn(
                        'border-b border-slate-100 transition-colors cursor-pointer',
                        isExpanded ? 'bg-blue-50/40 border-blue-100' : 'hover:bg-slate-50',
                      )}
                      onClick={() => setExpandedId(prev => prev === item.id ? null : item.id)}
                    >
                      <td className="px-4 py-3 text-slate-400">
                        {isExpanded
                          ? <ChevronDown className="w-4 h-4 text-blue-500" />
                          : <ChevronRight className="w-4 h-4" />
                        }
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'font-semibold transition-colors',
                          isExpanded ? 'text-blue-700' : 'text-slate-900',
                        )}>
                          {item.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 hidden sm:table-cell">
                        {item.advertiser ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-500 tabular-nums hidden sm:table-cell">
                        {fmtDuration(item.duration_seconds)}
                      </td>
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <StatusBadge status={item.fingerprint_status} />
                        {item.fingerprint_status === 'error' && item.fingerprint_error && (
                          <p className="text-xs text-red-500 mt-1 max-w-xs truncate" title={item.fingerprint_error}>
                            {item.fingerprint_error}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs hidden md:table-cell">
                        {fmtShortDate(item.created_at)}
                      </td>
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={isPending}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-40"
                          title="Eliminar huella"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr>
                        <td colSpan={7} className="p-0">
                          <DetailPanel id={item.id} name={item.name} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

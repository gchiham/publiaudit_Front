'use client'

import React, { useEffect, useState, useTransition } from 'react'
import { Source } from '@/lib/supabase'
import { toggleSourceActive, createSource, deleteSource } from '@/app/dashboard/fuentes/actions'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Trash2, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function relativeTime(iso: string, nowMs: number | null): string {
  if (nowMs == null) return 'hace --'
  const diff = Math.floor((nowMs - new Date(iso).getTime()) / 1000)
  if (diff < 60) return `hace ${diff}s`
  if (diff < 3600) return `hace ${Math.floor(diff / 60)}min`
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)}h`
  return `hace ${Math.floor(diff / 86400)}d`
}

function isStale(iso: string, nowMs: number | null): boolean {
  if (nowMs == null) return false
  return nowMs - new Date(iso).getTime() > 120_000
}


function formatLag(minutes: number): string {
  if (minutes <= 0) return 'al día'
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

function lagStatus(minutes: number): {
  label: string
  tone: string
  dot: string
} {
  if (minutes <= 5) {
    return {
      label: 'Saludable',
      tone: 'text-green-700 border-green-200 bg-green-50',
      dot: 'bg-green-500',
    }
  }
  if (minutes <= 15) {
    return {
      label: 'Atención',
      tone: 'text-amber-700 border-amber-200 bg-amber-50',
      dot: 'bg-amber-500',
    }
  }
  return {
    label: 'Crítico',
    tone: 'text-red-700 border-red-200 bg-red-50',
    dot: 'bg-red-500',
  }
}

// ---------------------------------------------------------------------------
// OrchestratorPill
// ---------------------------------------------------------------------------

function OrchestratorPill({ alive }: { alive: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium',
        alive
          ? 'bg-green-50 text-green-700 border border-green-200'
          : 'bg-red-50 text-red-700 border border-red-200'
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full',
          alive ? 'bg-green-500 animate-pulse' : 'bg-red-500'
        )}
      />
      {alive ? 'Orquestador activo' : 'Orquestador inactivo'}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Toggle switch
// ---------------------------------------------------------------------------

function ToggleSwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean
  onChange: (val: boolean) => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500',
        checked ? 'bg-green-500' : 'bg-slate-300',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition duration-200',
          checked ? 'translate-x-4' : 'translate-x-0'
        )}
      />
    </button>
  )
}

// ---------------------------------------------------------------------------
// MonitoringCell
// ---------------------------------------------------------------------------

function MonitoringCell({
  source,
  onToggle,
  pending,
}: {
  source: Source
  onToggle: (active: boolean) => void
  pending: boolean
}) {
  const statusBadge = {
    idle: (
      <Badge variant="outline" className="text-slate-500 border-slate-300 text-xs">
        Inactivo
      </Badge>
    ),
    running: (
      <Badge variant="outline" className="text-green-600 border-green-300 text-xs gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
        En vivo
      </Badge>
    ),
    error: (
      <Badge variant="outline" className="text-red-600 border-red-300 text-xs">
        Error
      </Badge>
    ),
  }[source.monitoring_status]

  return (
    <div className="flex items-center gap-2">
      <ToggleSwitch checked={source.active} onChange={onToggle} disabled={pending} />
      {statusBadge}
    </div>
  )
}

// ---------------------------------------------------------------------------
// AddSourceForm
// ---------------------------------------------------------------------------

type NewSourceData = {
  name: string
  url: string
  type: 'youtube' | 'radio' | 'stream'
  segment_minutes: number
  total_minutes: number
}

function AddSourceForm({
  onCancel,
  onSaved,
}: {
  onCancel: () => void
  onSaved: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [form, setForm] = useState<NewSourceData>({
    name: '',
    url: '',
    type: 'youtube',
    segment_minutes: 10,
    total_minutes: 120,
  })

  function set<K extends keyof NewSourceData>(key: K, value: NewSourceData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      await createSource(form)
      onSaved()
    })
  }

  return (
    <Card className="border-slate-200 mt-4">
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-600">Nombre</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                className="border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                placeholder="Ej. CNN En Español"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-600">URL</label>
              <input
                required
                type="url"
                value={form.url}
                onChange={(e) => set('url', e.target.value)}
                className="border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                placeholder="https://..."
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-600">Tipo</label>
              <select
                value={form.type}
                onChange={(e) => set('type', e.target.value as NewSourceData['type'])}
                className="border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 bg-white"
              >
                <option value="youtube">YouTube</option>
                <option value="radio">Radio</option>
                <option value="stream">Stream</option>
              </select>
            </div>
            {form.type === 'stream' && (
              <>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-600">Segmento (min)</label>
                  <input
                    type="number"
                    min={1}
                    value={form.segment_minutes}
                    onChange={(e) => set('segment_minutes', Number(e.target.value))}
                    className="border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-600">Total (min)</label>
                  <input
                    type="number"
                    min={1}
                    value={form.total_minutes}
                    onChange={(e) => set('total_minutes', Number(e.target.value))}
                    className="border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                  />
                </div>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? 'Guardando…' : 'Guardar'}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onCancel} disabled={pending}>
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// FingerprintAssignmentPanel
// ---------------------------------------------------------------------------

type AdWithAssignment = {
  id: string
  name: string
  advertiser: string | null
  fingerprint_status: string
  assigned: boolean
}

function FingerprintAssignmentPanel({ sourceId, onClose }: { sourceId: string; onClose: () => void }) {
  const [ads, setAds] = useState<AdWithAssignment[]>([])
  const [loading, setLoading] = useState(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/sources/${sourceId}/fingerprints`)
      .then(r => r.json())
      .then(data => { setAds(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [sourceId])

  async function toggleAd(ad: AdWithAssignment) {
    setTogglingId(ad.id)
    const method = ad.assigned ? 'DELETE' : 'POST'
    await fetch(`/api/sources/${sourceId}/fingerprints`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference_ad_id: ad.id }),
    })
    setAds(prev => prev.map(a => a.id === ad.id ? { ...a, assigned: !a.assigned } : a))
    setTogglingId(null)
  }

  const assignedCount = ads.filter(a => a.assigned).length

  return (
    <div className="border border-slate-200 rounded-lg bg-slate-50 p-4 mt-2">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700">Huellas asignadas</span>
          {assignedCount > 0 && (
            <Badge variant="outline" className="text-xs text-blue-600 border-blue-200 bg-blue-50">
              {assignedCount} activas
            </Badge>
          )}
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xs">✕ Cerrar</button>
      </div>
      {loading ? (
        <p className="text-sm text-slate-400">Cargando huellas…</p>
      ) : ads.length === 0 ? (
        <p className="text-sm text-slate-400">No hay huellas registradas con estado <em>ready</em>. Ve a Biblioteca → cargar anuncio.</p>
      ) : (
        <div className="space-y-2">
          {ads.map(ad => (
            <div key={ad.id} className="flex items-center justify-between bg-white rounded-md border border-slate-100 px-3 py-2">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-700">{ad.name}</span>
                {ad.advertiser && <span className="text-xs text-slate-400">{ad.advertiser}</span>}
              </div>
              <ToggleSwitch
                checked={ad.assigned}
                onChange={() => toggleAd(ad)}
                disabled={togglingId === ad.id}
              />
            </div>
          ))}
        </div>
      )}
      {ads.length > 0 && assignedCount === 0 && (
        <p className="text-xs text-amber-600 mt-2">⚠ Ninguna huella asignada — el monitoreo detectará todas las huellas globales.</p>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// FuentesPageClient
// ---------------------------------------------------------------------------

export function FuentesPageClient({
  items,
  orchestratorAlive,
}: {
  items: Source[]
  orchestratorAlive: boolean
}) {
  const [sources, setSources] = useState<Source[]>(items)
  const [showForm, setShowForm] = useState(false)
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set())
  const [, startTransition] = useTransition()
  const [nowMs, setNowMs] = useState<number | null>(null)
  const [expandedSourceId, setExpandedSourceId] = useState<string | null>(null)

  const count = sources.length
  const streamSources = sources.filter((s) => s.type === 'stream' && s.active)
  const healthyCount = streamSources.filter((s) => (s.stream_lag_minutes ?? 0) <= 5).length
  const warningCount = streamSources.filter(
    (s) => (s.stream_lag_minutes ?? 0) > 5 && (s.stream_lag_minutes ?? 0) <= 15
  ).length
  const criticalCount = streamSources.filter((s) => (s.stream_lag_minutes ?? 0) > 15).length

  useEffect(() => {
    setNowMs(Date.now())
    const timer = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  function markPending(id: string, on: boolean) {
    setPendingIds((prev) => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function handleToggle(source: Source, newActive: boolean) {
    // Optimistic update
    setSources((prev) =>
      prev.map((s) => (s.id === source.id ? { ...s, active: newActive } : s))
    )
    markPending(source.id, true)
    startTransition(async () => {
      await toggleSourceActive(source.id, newActive)
      markPending(source.id, false)
    })
  }

  function handleDelete(id: string) {
    if (!window.confirm('¿Eliminar esta fuente? Esta acción no se puede deshacer.')) return
    // Optimistic update
    setSources((prev) => prev.filter((s) => s.id !== id))
    startTransition(async () => {
      await deleteSource(id)
    })
  }

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className="text-sm text-slate-500 font-medium">
          {count} {count === 1 ? 'fuente' : 'fuentes'}
        </span>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              Saludables: {healthyCount}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Atención: {warningCount}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-700">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              Críticas: {criticalCount}
            </span>
          </div>
          <OrchestratorPill alive={orchestratorAlive} />
          <Button size="sm" onClick={() => setShowForm((v) => !v)}>
            <Plus className="w-4 h-4 mr-1" />
            Agregar fuente
          </Button>
        </div>
      </div>

      {/* Sources table */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100">
                <TableHead className="text-xs text-slate-500 font-semibold">Nombre</TableHead>
                <TableHead className="text-xs text-slate-500 font-semibold">Tipo</TableHead>
                <TableHead className="text-xs text-slate-500 font-semibold">Monitoreo</TableHead>
                <TableHead className="text-xs text-slate-500 font-semibold">Segmento</TableHead>
                <TableHead className="text-xs text-slate-500 font-semibold">Lag</TableHead>
                <TableHead className="text-xs text-slate-500 font-semibold">Cola</TableHead>
                <TableHead className="text-xs text-slate-500 font-semibold">
                  Última actividad
                </TableHead>
                <TableHead className="text-xs text-slate-500 font-semibold w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sources.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-slate-400 py-10 text-sm">
                    No hay fuentes registradas.
                  </TableCell>
                </TableRow>
              )}
              {sources.map((source) => (
                <React.Fragment key={source.id}>
                <TableRow className="border-slate-100 hover:bg-slate-50">
                  {/* Nombre */}
                  <TableCell className="font-medium">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                    >
                      {source.name}
                    </a>
                  </TableCell>

                  {/* Tipo */}
                  <TableCell>
                    <Badge variant="outline" className="text-xs capitalize">
                      {source.type}
                    </Badge>
                  </TableCell>

                  {/* Monitoreo */}
                  <TableCell>
                    <MonitoringCell
                      source={source}
                      onToggle={(active) => handleToggle(source, active)}
                      pending={pendingIds.has(source.id)}
                    />
                  </TableCell>

                  {/* Segmento */}
                  <TableCell className="text-sm text-slate-600">
                    {source.type === 'stream' ? (
                      <span>
                        {source.segment_minutes}min{' '}
                        <span className="text-slate-400">/ {source.total_minutes}min total</span>
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </TableCell>

                  {/* Lag */}
                  <TableCell className="text-sm">
                    {source.type === 'stream' ? (
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium',
                            lagStatus(source.stream_lag_minutes ?? 0).tone
                          )}
                        >
                          <span className={cn('h-1.5 w-1.5 rounded-full', lagStatus(source.stream_lag_minutes ?? 0).dot)} />
                          {lagStatus(source.stream_lag_minutes ?? 0).label}
                        </span>
                        <span className="text-slate-600">{formatLag(source.stream_lag_minutes ?? 0)}</span>
                      </div>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </TableCell>

                  {/* Cola */}
                  <TableCell className="text-sm text-slate-600">
                    {source.type === 'stream' ? (
                      <span>
                        {source.stream_queue_depth ?? 0}
                        <span className="text-slate-400">
                          {' '}
                          ({source.processed_segments ?? 0}/{source.captured_segments ?? 0})
                        </span>
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </TableCell>

                  {/* Última actividad */}
                  <TableCell className="text-sm">
                    {source.heartbeat_at ? (
                      <span
                        className={cn(
                          source.monitoring_status === 'running' &&
                            isStale(source.heartbeat_at, nowMs)
                            ? 'text-red-600'
                            : 'text-slate-500'
                        )}
                      >
                        {relativeTime(source.heartbeat_at, nowMs)}
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </TableCell>

                  {/* Acciones */}
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setExpandedSourceId(expandedSourceId === source.id ? null : source.id)}
                        title="Gestionar huellas asignadas"
                        className={cn(
                          "p-1.5 rounded-md text-xs font-medium transition-colors",
                          expandedSourceId === source.id
                            ? "text-blue-600 bg-blue-50"
                            : "text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                        )}
                      >
                        🎵
                      </button>
                      <button
                        onClick={() => handleDelete(source.id)}
                        title="Eliminar fuente"
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
                {expandedSourceId === source.id && (
                  <TableRow>
                    <TableCell colSpan={8} className="pt-0 pb-3 px-4">
                      <FingerprintAssignmentPanel
                        sourceId={source.id}
                        onClose={() => setExpandedSourceId(null)}
                      />
                    </TableCell>
                  </TableRow>
                )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add source form */}
      {showForm && (
        <AddSourceForm
          onCancel={() => setShowForm(false)}
          onSaved={() => setShowForm(false)}
        />
      )}
    </div>
  )
}

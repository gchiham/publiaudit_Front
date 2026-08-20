'use client'
import { useState, useTransition, useMemo } from 'react'
import { AdDetection } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Trash2, Download, LayoutList, BarChart2, Copy, ExternalLink, Fingerprint, Play } from 'lucide-react'
import { deleteAdDetection } from '@/app/dashboard/configuracion/actions'

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6']

const DATE_RANGES = [
  { label: 'Hoy',    days: 0 },
  { label: '7 días', days: 7 },
  { label: '30 días',days: 30 },
  { label: 'Todo',   days: -1 },
]

function filterByRange(items: AdDetection[], days: number): AdDetection[] {
  if (days === -1) return items
  const cutoff = new Date()
  cutoff.setHours(0, 0, 0, 0)
  if (days > 0) cutoff.setDate(cutoff.getDate() - days)
  return items.filter(i => new Date(i.detected_at) >= cutoff)
}

function exportCSV(items: AdDetection[]) {
  const rows = [
    ['ID', 'Anuncio', 'Fuente', 'Inicio (s)', 'Fin (s)', 'Duración (s)', 'Confianza', 'Frase detectada', 'Detectado'],
    ...items.map(i => [
      i.id, i.ad_name, (i as any).sources?.name ?? '', i.start_time, i.end_time,
      i.duration, i.confidence, i.fragment ?? '', i.detected_at,
    ]),
  ]
  const csv = rows.map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = `anuncios_${new Date().toISOString().slice(0,10)}.csv`
  a.click(); URL.revokeObjectURL(url)
}

function buildSeekUrl(sourceUrl: string, startSeconds: number): string {
  try {
    const url = new URL(sourceUrl)
    const s = Math.max(0, Math.floor(startSeconds))
    const host = url.hostname.toLowerCase()
    const isYoutube = host.includes('youtube.com') || host.includes('youtu.be')
    if (!isYoutube) return sourceUrl

    if (host.includes('youtu.be')) {
      url.searchParams.set('t', `${s}`)
      return url.toString()
    }

    url.searchParams.set('t', `${s}s`)
    return url.toString()
  } catch {
    return sourceUrl
  }
}

function SummaryView({ items }: { items: AdDetection[] }) {
  const adNames = [...new Set(items.map(d => d.ad_name))]

  const summary = useMemo(() => {
    const map: Record<string, { ad_id: string; ad_name: string; total: number; first: string; last: string }> = {}
    items.forEach(d => {
      if (!map[d.ad_id]) map[d.ad_id] = { ad_id: d.ad_id, ad_name: d.ad_name, total: 0, first: d.detected_at, last: d.detected_at }
      map[d.ad_id].total++
      if (d.detected_at < map[d.ad_id].first) map[d.ad_id].first = d.detected_at
      if (d.detected_at > map[d.ad_id].last) map[d.ad_id].last = d.detected_at
    })
    return Object.values(map).sort((a, b) => b.total - a.total)
  }, [items])

  const chartData = useMemo(() => {
    const hours: Record<string, Record<string, number>> = {}
    for (let i = 0; i < 24; i++) hours[String(i).padStart(2, '0') + ':00'] = {}
    items.forEach(d => {
      const h = String(new Date(d.detected_at).getHours()).padStart(2, '0') + ':00'
      hours[h][d.ad_name] = (hours[h][d.ad_name] ?? 0) + 1
    })
    return Object.entries(hours).map(([hour, vals]) => ({ hour, ...vals }))
  }, [items])

  const fmt = (s: string) => new Date(s).toLocaleString('es', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

  return (
    <>
      <Card>
        <CardHeader><CardTitle className="text-base">Apariciones por hora</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={2} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip /><Legend />
              {adNames.map((name, i) => <Bar key={name} dataKey={name} fill={COLORS[i % COLORS.length]} radius={[3, 3, 0, 0]} />)}
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Frecuencia por anuncio</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Anuncio</TableHead>
                  <TableHead className="text-right">Apariciones</TableHead>
                  <TableHead>Primera</TableHead>
                  <TableHead>Última</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.map(item => (
                  <TableRow key={item.ad_id}>
                    <TableCell className="font-medium">{item.ad_name}</TableCell>
                    <TableCell className="text-right"><Badge>{item.total}</Badge></TableCell>
                    <TableCell className="text-slate-500 text-sm">{fmt(item.first)}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{fmt(item.last)}</TableCell>
                  </TableRow>
                ))}
                {summary.length === 0 && (
                  <TableRow><TableCell colSpan={4} className="text-center py-12 text-slate-400">Sin anuncios detectados</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  )
}

function fmtLocalTime(isoLocal: string | null | undefined, fallback: string): string {
  if (!isoLocal) return fallback
  const d = new Date(isoLocal)
  return d.toLocaleString('es', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' HN'
}

function fmtOffset(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}h ${m}m ${s}s`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

function DetailView({ items, onDelete }: { items: AdDetection[]; onDelete: (id: string) => void }) {
  const fmt = (s: string) => new Date(s).toLocaleString('es', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
  const fmtDur = (s: number) => `${Math.floor(s)}s`
  const fmtSec = (n: number) => `${Math.max(0, Math.floor(n))}s`
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const confidenceVariant: Record<string, string> = {
    alta: 'bg-green-100 text-green-700',
    media: 'bg-yellow-100 text-yellow-700',
    baja: 'bg-slate-100 text-slate-600',
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Detecciones individuales ({items.length})</CardTitle></CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Anuncio</TableHead>
                <TableHead>Fuente</TableHead>
                <TableHead>Detectado</TableHead>
                <TableHead>Rango</TableHead>
                <TableHead>Duración</TableHead>
                <TableHead>Confianza</TableHead>
                <TableHead>Frase detectada</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map(item => {
                const isFingerprint = item.detection_method === 'fingerprint'
                const detectedTime = isFingerprint
                  ? fmtLocalTime(item.detected_at_local, fmt(item.detected_at))
                  : fmt(item.detected_at)

                return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-sm">
                    <div className="flex items-center gap-1.5">
                      {isFingerprint && (
                        <span title="Detectado por huella de audio">
                          <Fingerprint className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        </span>
                      )}
                      {item.ad_name}
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">{(item as any).sources?.name ?? '—'}</TableCell>
                  <TableCell className="text-slate-500 text-sm tabular-nums">{detectedTime}</TableCell>
                  <TableCell className="text-slate-500 text-sm tabular-nums">
                    {isFingerprint
                      ? <span className="text-xs text-slate-400">@ {fmtOffset(item.start_time)}</span>
                      : <>{fmtSec(item.start_time)} - {fmtSec(item.end_time)}</>
                    }
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm tabular-nums">
                    {isFingerprint ? '—' : fmtDur(item.duration)}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${confidenceVariant[item.confidence] ?? 'bg-slate-100 text-slate-600'}`}>
                      {item.confidence ?? '—'}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[280px]">
                    {isFingerprint ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-blue-600 bg-blue-50 border border-blue-100 rounded-md px-2 py-1 font-medium">
                          {item.fragment}
                        </span>
                        {item.evidence_clip_url && (
                          <a
                            href={item.evidence_clip_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Escuchar clip de evidencia (5s antes + 5s después)"
                            className="flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-md px-2 py-1 font-medium transition-colors"
                          >
                            <Play className="w-3 h-3" /> Evidencia
                          </a>
                        )}
                      </div>
                    ) : item.fragment ? (
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-normal break-words bg-slate-50 border border-slate-200 rounded-md px-2 py-1">
                        "{item.fragment}"
                      </p>
                    ) : (
                      <span className="text-xs text-slate-400">Sin frase disponible</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {!isFingerprint && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          title="Copiar frase detectada"
                          disabled={!item.fragment}
                          onClick={async () => {
                            if (!item.fragment) return
                            await navigator.clipboard.writeText(item.fragment)
                            setCopiedId(item.id)
                            setTimeout(() => setCopiedId((current) => (current === item.id ? null : current)), 1200)
                          }}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      )}
                      {item.sources?.url && !isFingerprint ? (
                        <a
                          href={buildSeekUrl(item.sources.url, item.start_time)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Ir al audio en este segundo"
                          className="inline-flex"
                        >
                          <Button type="button" variant="ghost" size="icon-sm">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </a>
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onDelete(item.id)}
                        title="Eliminar detección"
                        className="text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    {copiedId === item.id ? (
                      <p className="mt-1 text-[11px] text-green-600">Frase copiada</p>
                    ) : null}
                  </TableCell>
                </TableRow>
                )
              })}
              {items.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center py-12 text-slate-400">Sin detecciones para este filtro</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

export function AdsPageClient({ items: initial }: { items: AdDetection[] }) {
  const [items, setItems] = useState(initial)
  const [rangeDays, setRangeDays] = useState(0)
  const [adFilter, setAdFilter] = useState('todos')
  const [view, setView] = useState<'resumen' | 'detalle'>('resumen')
  const [isPending, startTransition] = useTransition()

  const adNames = useMemo(() => ['todos', ...new Set(initial.map(d => d.ad_name))], [initial])

  const filtered = useMemo(() => {
    let result = filterByRange(items, rangeDays)
    if (adFilter !== 'todos') result = result.filter(d => d.ad_name === adFilter)
    return result
  }, [items, rangeDays, adFilter])

  function handleDelete(id: string) {
    setItems(prev => prev.filter(i => i.id !== id))
    startTransition(async () => {
      await deleteAdDetection(id)
    })
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Date range */}
        <div className="flex rounded-lg border border-slate-200 overflow-hidden text-sm">
          {DATE_RANGES.map(r => (
            <button
              key={r.days}
              onClick={() => setRangeDays(r.days)}
              className={`px-3 py-1.5 transition-colors ${rangeDays === r.days ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Ad filter */}
        <select
          value={adFilter}
          onChange={e => setAdFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          {adNames.map(n => (
            <option key={n} value={n}>{n === 'todos' ? 'Todos los anuncios' : n}</option>
          ))}
        </select>

        <span className="text-sm text-slate-400">{filtered.length} detección{filtered.length !== 1 ? 'es' : ''}</span>

        {/* View toggle + export */}
        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 overflow-hidden">
            <button
              onClick={() => setView('resumen')}
              title="Vista resumen"
              className={`p-1.5 transition-colors ${view === 'resumen' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <BarChart2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('detalle')}
              title="Vista detalle"
              className={`p-1.5 transition-colors ${view === 'detalle' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>
          <Button variant="outline" size="sm" onClick={() => exportCSV(filtered)}>
            <Download className="w-4 h-4 mr-1" /> Exportar CSV
          </Button>
        </div>
      </div>

      {isPending && <p className="text-xs text-slate-400 animate-pulse">Eliminando...</p>}

      {view === 'resumen'
        ? <SummaryView items={filtered} />
        : <DetailView items={filtered} onDelete={handleDelete} />
      }
    </div>
  )
}

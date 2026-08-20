'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { updateAds, updateAdsForActiveSources, type Ad } from '@/app/dashboard/configuracion/actions'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'

function KeywordPills({
  keywords,
  onRemove,
  onAdd,
  disabled,
}: {
  keywords: string[]
  onRemove: (k: string) => void
  onAdd: (k: string) => void
  disabled: boolean
}) {
  const [input, setInput] = useState('')

  function handleAdd() {
    const v = input.trim()
    if (!v || keywords.includes(v)) return
    onAdd(v)
    setInput('')
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5 min-h-[1.5rem]">
        {keywords.map(k => (
          <span
            key={k}
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs text-slate-700"
          >
            {k}
            <button
              type="button"
              onClick={() => onRemove(k)}
              disabled={disabled}
              className="text-slate-400 hover:text-slate-700 disabled:opacity-40 leading-none"
            >
              ×
            </button>
          </span>
        ))}
        {keywords.length === 0 && (
          <span className="text-xs text-slate-400 italic">Sin palabras clave</span>
        )}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAdd() } }}
          disabled={disabled}
          placeholder="Nueva palabra clave..."
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-50"
        />
        <Button type="button" variant="outline" size="sm" onClick={handleAdd} disabled={disabled || !input.trim()}>
          Agregar
        </Button>
      </div>
    </div>
  )
}

function AdCard({
  ad,
  onChange,
  onDelete,
  disabled,
}: {
  ad: Ad
  onChange: (updated: Ad) => void
  onDelete: () => void
  disabled: boolean
}) {
  const [expanded, setExpanded] = useState(true)

  return (
    <Card className="border-slate-200">
      <CardHeader className="py-3 px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded(v => !v)}
            className="flex-1 flex items-center gap-2 text-left"
          >
            {expanded ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
            <span className="text-sm font-medium text-slate-800 truncate">{ad.nombre || 'Nuevo anuncio'}</span>
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={disabled}
            className="text-slate-400 hover:text-red-500 transition-colors disabled:opacity-40 p-1"
            title="Eliminar anuncio"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="px-4 pb-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">Nombre</label>
              <input
                type="text"
                value={ad.nombre}
                onChange={e => onChange({ ...ad, nombre: e.target.value })}
                disabled={disabled}
                placeholder="Ej: Banco Nacional"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-50"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">ID único</label>
              <input
                type="text"
                value={ad.id}
                onChange={e => onChange({ ...ad, id: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                disabled={disabled}
                placeholder="Ej: banco_nacional"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-50"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Descripción</label>
            <input
              type="text"
              value={ad.descripcion}
              onChange={e => onChange({ ...ad, descripcion: e.target.value })}
              disabled={disabled}
              placeholder="Breve descripción del anuncio"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-50"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Palabras clave</label>
            <KeywordPills
              keywords={ad.palabras_clave}
              onRemove={k => onChange({ ...ad, palabras_clave: ad.palabras_clave.filter(p => p !== k) })}
              onAdd={k => onChange({ ...ad, palabras_clave: [...ad.palabras_clave, k] })}
              disabled={disabled}
            />
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export function AdsEditor({
  sourceId,
  sourceName,
  activeSourcesCount,
  anuncios: initial,
}: {
  sourceId: string
  sourceName: string
  activeSourcesCount: number
  anuncios: Ad[]
}) {
  const [anuncios, setAnuncios] = useState<Ad[]>(initial)
  const [isPending, startTransition] = useTransition()
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  function save(next: Ad[]) {
    startTransition(async () => {
      await updateAds(sourceId, next)
      setLastSaved(new Date())
    })
  }

  function applyToAllActive() {
    startTransition(async () => {
      await updateAdsForActiveSources(anuncios)
      setLastSaved(new Date())
    })
  }

  function handleChange(index: number, updated: Ad) {
    const next = anuncios.map((a, i) => i === index ? updated : a)
    setAnuncios(next)
    save(next)
  }

  function handleDelete(index: number) {
    const next = anuncios.filter((_, i) => i !== index)
    setAnuncios(next)
    save(next)
  }

  function handleAdd() {
    const next = [...anuncios, { id: `anuncio_${Date.now()}`, nombre: '', descripcion: '', palabras_clave: [] }]
    setAnuncios(next)
    save(next)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="text-xs text-slate-500">
            Editando fuente: <span className="font-medium text-slate-700">{sourceName}</span>
          </div>
          {isPending && <span className="text-xs text-slate-400 animate-pulse">Guardando...</span>}
          {!isPending && lastSaved && (
            <span className="text-xs text-slate-400">
              Guardado a las {lastSaved.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setConfirmOpen(true)}
            disabled={isPending || activeSourcesCount <= 1}
            title={activeSourcesCount <= 1 ? 'No hay más fuentes activas para aplicar' : undefined}
          >
            Aplicar a {activeSourcesCount} activas
          </Button>
          <Button type="button" size="sm" onClick={handleAdd} disabled={isPending}>
            <Plus className="w-4 h-4 mr-1" /> Nuevo anuncio
          </Button>
        </div>
      </div>

      {anuncios.length === 0 && (
        <p className="text-sm text-slate-400 italic py-4 text-center">
          No hay anuncios configurados. Agrega uno para comenzar a monitorear.
        </p>
      )}

      <div className="space-y-3">
        {anuncios.map((ad, i) => (
          <AdCard
            key={ad.id + i}
            ad={ad}
            onChange={updated => handleChange(i, updated)}
            onDelete={() => handleDelete(i)}
            disabled={isPending}
          />
        ))}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Aplicar anuncios a fuentes activas"
        description={`Esto copiará los anuncios de "${sourceName}" a las ${activeSourcesCount} fuentes activas. Esta acción reemplaza los anuncios actuales de esas fuentes.`}
        confirmLabel="Sí, aplicar"
        cancelLabel="Cancelar"
        pending={isPending}
        destructive={activeSourcesCount > 10}
        onConfirm={applyToAllActive}
      />
    </div>
  )
}

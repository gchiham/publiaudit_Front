'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { updateTopics, updateTopicsForActiveSources } from '@/app/dashboard/configuracion/actions'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'

interface TopicsEditorProps {
  sourceId: string
  sourceName: string
  activeSourcesCount: number
  temas: string[]
  excluir: string[]
}

interface SectionProps {
  label: string
  description: string
  items: string[]
  onRemove: (item: string) => void
  onAdd: (item: string) => void
  isPending: boolean
}

function TopicSection({ label, description, items, onRemove, onAdd, isPending }: SectionProps) {
  const [input, setInput] = useState('')

  function handleAdd() {
    const trimmed = input.trim()
    if (!trimmed || items.includes(trimmed)) return
    onAdd(trimmed)
    setInput('')
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAdd()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{label}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2 min-h-[2rem]">
          {items.length === 0 && (
            <span className="text-sm text-slate-400 italic">Sin temas configurados</span>
          )}
          {items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-3 py-0.5 text-sm text-slate-700"
            >
              {item}
              <button
                type="button"
                onClick={() => onRemove(item)}
                disabled={isPending}
                aria-label={`Eliminar "${item}"`}
                className="ml-1 text-slate-400 hover:text-slate-700 disabled:opacity-40 leading-none"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isPending}
            placeholder="Nuevo tema..."
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-50"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAdd}
            disabled={isPending || !input.trim()}
          >
            Agregar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function TopicsEditor({
  sourceId,
  sourceName,
  activeSourcesCount,
  temas: initialTemas,
  excluir: initialExcluir,
}: TopicsEditorProps) {
  const [temas, setTemas] = useState<string[]>(initialTemas)
  const [excluir, setExcluir] = useState<string[]>(initialExcluir)
  const [isPending, startTransition] = useTransition()
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  function save(nextTemas: string[], nextExcluir: string[]) {
    startTransition(async () => {
      await updateTopics(sourceId, { temas: nextTemas, excluir: nextExcluir })
      setLastSaved(new Date())
    })
  }

  function applyToAllActive() {
    startTransition(async () => {
      await updateTopicsForActiveSources({ temas, excluir })
      setLastSaved(new Date())
    })
  }

  function addTema(item: string) {
    const next = [...temas, item]
    setTemas(next)
    save(next, excluir)
  }

  function removeTema(item: string) {
    const next = temas.filter((t) => t !== item)
    setTemas(next)
    save(next, excluir)
  }

  function addExcluir(item: string) {
    const next = [...excluir, item]
    setExcluir(next)
    save(temas, next)
  }

  function removeExcluir(item: string) {
    const next = excluir.filter((t) => t !== item)
    setExcluir(next)
    save(temas, next)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          Editando fuente: <span className="font-medium text-slate-700">{sourceName}</span>
        </div>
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
      </div>
      <div className="flex items-center gap-3 h-5">
        {isPending && (
          <span className="text-xs text-slate-400 animate-pulse">Guardando...</span>
        )}
        {!isPending && lastSaved && (
          <span className="text-xs text-slate-400">
            Guardado a las{' '}
            {lastSaved.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>

      <TopicSection
        label="Temas de interés"
        description="El pipeline analizará y destacará noticias relacionadas con estos temas."
        items={temas}
        onAdd={addTema}
        onRemove={removeTema}
        isPending={isPending}
      />

      <TopicSection
        label="Temas a excluir"
        description="Las noticias que traten principalmente estos temas serán ignoradas."
        items={excluir}
        onAdd={addExcluir}
        onRemove={removeExcluir}
        isPending={isPending}
      />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Aplicar temas a fuentes activas"
        description={`Esto copiará los temas de "${sourceName}" a las ${activeSourcesCount} fuentes activas. Esta acción reemplaza los temas actuales de esas fuentes.`}
        confirmLabel="Sí, aplicar"
        cancelLabel="Cancelar"
        pending={isPending}
        destructive={activeSourcesCount > 10}
        onConfirm={applyToAllActive}
      />
    </div>
  )
}

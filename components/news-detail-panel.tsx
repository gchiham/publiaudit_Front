'use client'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { AudioPlayer } from '@/components/audio-player'
import { NewsDetection } from '@/lib/supabase'

type Props = { item: NewsDetection | null; onClose: () => void }

export function NewsDetailPanel({ item, onClose }: Props) {
  if (!item) return null
  const fmt = (s: number) => `${Math.floor(s/60)}m ${Math.floor(s%60)}s`
  return (
    <Sheet open={!!item} onOpenChange={open => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-base leading-snug pr-8">{item.headline}</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            <Badge variant="outline">{item.topic}</Badge>
            <Badge variant="secondary">{fmt(item.duration)}</Badge>
            <span className="text-xs text-slate-500">{new Date(item.detected_at).toLocaleString('es')}</span>
          </div>
          <AudioPlayer url={item.clip_url} duration={item.duration} />
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Resumen</p>
            <p className="text-sm text-slate-700 leading-relaxed">{item.summary}</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

'use client'
import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NewsDetailPanel } from '@/components/news-detail-panel'
import { NewsDetection } from '@/lib/supabase'
import { Play } from 'lucide-react'

export function NewsTableClient({ items }: { items: NewsDetection[] }) {
  const [selected, setSelected] = useState<NewsDetection | null>(null)
  const fmt = (s: number) => `${Math.floor(s / 60)}m ${Math.floor(s % 60)}s`

  return (
    <div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Titular</TableHead>
              <TableHead>Fuente</TableHead>
              <TableHead>Tema</TableHead>
              <TableHead>Hora</TableHead>
              <TableHead>Dur.</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map(item => (
              <TableRow
                key={item.id}
                className="cursor-pointer hover:bg-slate-50"
                onClick={() => setSelected(item)}
              >
                <TableCell className="font-medium max-w-xs truncate">{item.headline}</TableCell>
                <TableCell className="text-slate-500 text-sm">{(item as any).sources?.name ?? '—'}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs">{item.topic}</Badge>
                </TableCell>
                <TableCell className="text-slate-500 text-sm tabular-nums">
                  {new Date(item.detected_at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                </TableCell>
                <TableCell className="text-slate-500 text-sm tabular-nums">{fmt(item.duration)}</TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={e => { e.stopPropagation(); setSelected(item) }}
                  >
                    <Play className="w-3 h-3" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-400">
                  Sin noticias detectadas
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <NewsDetailPanel item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

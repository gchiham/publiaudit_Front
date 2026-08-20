'use client'
import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Play, Pause, Download } from 'lucide-react'

type Props = { url: string; duration?: number }

export function AudioPlayer({ url, duration }: Props) {
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const audioRef = useRef<HTMLAudioElement>(null)
  const fmt = (s: number) => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`

  if (!url) {
    return (
      <div className="flex items-center gap-3 bg-slate-100 rounded-lg px-4 py-3 text-sm text-slate-500">
        Sin clip de audio disponible en modo demo
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 bg-slate-100 rounded-lg px-4 py-3">
      <audio ref={audioRef} src={url}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime ?? 0)}
        onEnded={() => setPlaying(false)} />
      <Button size="sm" variant="outline" onClick={() => { if (!audioRef.current) return; playing ? audioRef.current.pause() : audioRef.current.play(); setPlaying(!playing) }}>
        {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </Button>
      <span className="text-sm text-slate-600 tabular-nums">{fmt(currentTime)} / {fmt(duration ?? 0)}</span>
      <a href={url} download className="ml-auto">
        <Button size="sm" variant="ghost"><Download className="w-4 h-4" /></Button>
      </a>
    </div>
  )
}

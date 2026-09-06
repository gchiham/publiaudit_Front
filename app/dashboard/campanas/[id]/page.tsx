'use client'
import { useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Megaphone, BadgeCheck, Radio, CirclePlay,
  Loader, ChevronLeft, ChevronRight, Target, Plus
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@clerk/nextjs'
import { Card } from '@/components/ds/card'
import { Badge } from '@/components/ds/badge'
import { Avatar } from '@/components/ds/avatar'
import { KpiCard } from '@/components/ds/kpi-card'
import { AdDialog } from '@/components/ad-dialog'
import { useCampaign, useCampaignAds, useDetections } from '@/lib/api/hooks'
import { getClipUrl } from '@/lib/api/mutations'
import { EmptyState } from '@/components/ds/empty-state'
import type { Ad } from '@/lib/api/types'
import {
  CONFIDENCE_MAP, parseAirTime, stationName, stationType,
  type CampaignStatus
} from '@/lib/api/types'

const STATUS_TONE: Record<CampaignStatus | string, 'success' | 'warning' | 'neutral'> = {
  active: 'success', paused: 'warning', archived: 'neutral',
}
const STATUS_LABEL: Record<CampaignStatus | string, string> = {
  active: 'Activa', paused: 'Pausada', archived: 'Archivada',
}

function periodLabel(start: string | null, end: string | null, type: string): string {
  if (!start && !end) return type === 'ongoing' ? 'Continua' : '—'
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
  return [start && fmt(start), end && fmt(end)].filter(Boolean).join(' – ')
}

export default function CampanaDetailPage() {
  const params = useParams<{ id: string }>()
  const campaignId = params.id
  const { getToken } = useAuth()

  const [page, setPage] = useState(1)
  const [playingId, setPlayingId] = useState<number | null>(null)
  const [adDialogOpen, setAdDialogOpen] = useState(false)
  const [editAd, setEditAd] = useState<Ad | null>(null)

  const { data: campaign } = useCampaign(campaignId)
  const { data: ads,      isLoading: aL } = useCampaignAds(campaignId)
  const { data: detPage,  isLoading: dL } = useDetections({
    campaign_id: campaignId, page, page_size: 20,
  })

  const C = campaign ?? {
    id: campaignId, name: 'Cargando…', client_name: '—',
    status: 'active' as CampaignStatus, total_airings: 0, total_ads: 0,
    score_promedio: 0, campaign_type: 'ongoing' as const,
    start_date: null, end_date: null,
  }
  const adList   = ads ?? []
  const dets     = detPage?.results ?? []
  const total    = detPage?.total ?? 0
  const pages    = detPage?.pages ?? 1

  async function handlePlay(detId: number, hasClip: boolean) {
    if (!hasClip) return
    setPlayingId(detId)
    try {
      const url = await getClipUrl(detId, getToken)
      window.open(url, '_blank')
    } catch {
      toast.error('No se pudo cargar el clip. Intenta de nuevo.')
    } finally {
      setPlayingId(null)
    }
  }

  return (
    <div className="pa-screen">
      {/* Breadcrumb */}
      <div style={{ marginBottom: 20 }}>
        <Link href="/dashboard/campanas"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13,
            color: 'var(--text-tertiary)', textDecoration: 'none', fontWeight: 500,
            transition: 'color 180ms' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent-text)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-tertiary)')}>
          <ArrowLeft size={14} /> Campañas
        </Link>
      </div>

      {/* Page header */}
      <div className="pa-pagehead" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Avatar name={C.client_name} shape="square" size={48} />
          <div>
            <h1 className="pa-pagehead__title" style={{ margin: 0 }}>{C.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 5 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{C.client_name}</span>
              <Badge tone={STATUS_TONE[C.status]}>{STATUS_LABEL[C.status] ?? C.status}</Badge>
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                {periodLabel(C.start_date, C.end_date, C.campaign_type)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI summary */}
      <div className="pa-kpigrid" style={{ marginBottom: 'var(--space-6)' }}>
        <KpiCard label="Emisiones confirmadas" value={C.total_airings.toLocaleString('es')}
          icon={<BadgeCheck size={16} />} caption="total acumulado" />
        <KpiCard label="Anuncios activos" value={adList.filter(a => a.status === 'active').length || C.total_ads}
          icon={<Megaphone size={16} />} caption="en esta campaña" />
        <KpiCard label="Confianza" value={(C.score_promedio ?? 0) > 100 ? Math.round((C.score_promedio ?? 0) / 100) : (C.score_promedio ?? 0)} unit="%"
          icon={<Target size={16} />} caption="promedio de detección" />
        <KpiCard label="Señales" value={new Set(dets.map(d => d.stream_id)).size}
          icon={<Radio size={16} />} caption="con detecciones" />
      </div>

      {/* Ads list */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
      <Card title="Anuncios" flush
        actions={
          <button className="pa-btn pa-btn--accent pa-btn--sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            onClick={() => { setEditAd(null); setAdDialogOpen(true) }}>
            <Plus size={13} /> Nuevo anuncio
          </button>
        }>
        {adList.length === 0 ? (
          <div style={{ padding: '28px 24px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 13 }}>
            {aL ? 'Cargando anuncios…' : 'Sin anuncios registrados en esta campaña.'}
          </div>
        ) : (
          <div className="pa-table-wrap">
            <table className="pa-table">
              <thead>
                <tr>
                  <th>Anuncio</th>
                  <th className="pa-num">Duración</th>
                  <th className="pa-num">Emisiones</th>
                  <th>Última emisión</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {adList.map(ad => (
                  <tr key={ad.id} className="pa-row-click" onClick={() => { setEditAd(ad); setAdDialogOpen(true) }}>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.35 }}>
                        <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>
                          {ad.name}
                        </span>
                        {ad.description && (
                          <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{ad.description}</span>
                        )}
                      </div>
                    </td>
                    <td className="pa-num">
                      <span className="pa-mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {ad.duration_seconds}s
                      </span>
                    </td>
                    <td className="pa-num">
                      <span className="pa-mono" style={{ fontWeight: 700, color: 'var(--text-strong)' }}>
                        {ad.total_airings.toLocaleString('es')}
                      </span>
                    </td>
                    <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                      {ad.ultimo_airing
                        ? parseAirTime(ad.ultimo_airing).date + ' ' + parseAirTime(ad.ultimo_airing).time
                        : '—'}
                    </td>
                    <td>
                      <Badge tone={ad.status === 'active' ? 'success' : 'neutral'}>
                        {ad.status === 'active' ? 'Activo' : 'Pausado'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      </div>

      {/* Detections */}
      <Card title="Emisiones recientes" flush
        actions={
          <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
            {total.toLocaleString('es')} total
          </span>
        }>
        {dL ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
            Cargando emisiones…
          </div>
        ) : dets.length === 0 ? (
          <EmptyState
            icon={BadgeCheck}
            title="Sin emisiones todavía"
            description="Aún no hay detecciones confirmadas para esta campaña."
          />
        ) : (
        <div className="pa-table-wrap">
          <table className="pa-table">
            <thead>
              <tr>
                <th>Hora</th>
                <th>Anuncio</th>
                <th>Señal</th>
                <th>Tipo</th>
                <th className="pa-num">Score</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {dets.map(r => {
                const { time, date } = parseAirTime(r.air_time_hn)
                const conf = CONFIDENCE_MAP[r.confidence_level]
                const sourceName = stationName(r.stream_id, r.stream_name)
                const sourceType = stationType(r.stream_id, r.media_type)
                const hasClip = !!r.clip_s3_key
                const isPlaying = playingId === r.id

                return (
                  <tr key={r.id}>
                    <td>
                      <div className="pa-cell-time">
                        <span className="pa-mono">{time}</span>
                        <span className="pa-cell-time__date">{date}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 'var(--text-sm)', color: 'var(--text-strong)', fontWeight: 500 }}>
                      {r.ad_name}
                    </td>
                    <td style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{sourceName}</td>
                    <td>
                      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
                        color: sourceType === 'tv' ? 'var(--media-tv)' : 'var(--media-radio)' }}>
                        {sourceType.toUpperCase()}
                      </span>
                    </td>
                    <td className="pa-num">
                      <span className="pa-mono" style={{ fontSize: 12.5, fontWeight: 600,
                        color: conf.tone === 'success' ? 'var(--success-fg)' : conf.tone === 'warning' ? 'var(--warning-fg)' : 'var(--text-tertiary)' }}>
                        {conf.label}
                      </span>
                    </td>
                    <td><Badge tone={conf.tone}>{conf.label}</Badge></td>
                    <td className="pa-table__row-action">
                      <button className="pa-icon-btn pa-icon-btn--sm"
                        aria-label="Reproducir clip"
                        disabled={!hasClip || isPlaying}
                        style={{ opacity: hasClip ? 1 : 0.3 }}
                        onClick={() => handlePlay(r.id, hasClip)}>
                        {isPlaying
                          ? <Loader size={15} style={{ animation: 'pa-spin 1s linear infinite' }} />
                          : <CirclePlay size={16} />}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        )}

        {/* Pager */}
        {!dL && dets.length > 0 && (
        <div className="pa-table-foot">
          <span>Mostrando <strong>{dets.length}</strong> de <strong>{total.toLocaleString('es')}</strong></span>
          <div className="pa-pager">
            <button className="pa-icon-btn pa-icon-btn--secondary pa-icon-btn--sm"
              disabled={page <= 1} onClick={() => setPage(p => p - 1)} aria-label="Anterior">
              <ChevronLeft size={15} />
            </button>
            <span className="pa-pager__page">{page}</span>
            <span className="pa-pager__of">/ {pages}</span>
            <button className="pa-icon-btn pa-icon-btn--secondary pa-icon-btn--sm"
              disabled={page >= pages} onClick={() => setPage(p => p + 1)} aria-label="Siguiente">
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
        )}
      </Card>

      <AdDialog
        open={adDialogOpen}
        onClose={() => { setAdDialogOpen(false); setEditAd(null) }}
        campaignId={campaignId}
        ad={editAd}
      />
    </div>
  )
}

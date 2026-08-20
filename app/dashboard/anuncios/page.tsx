export const dynamic = 'force-dynamic'

import { AdDetection, IS_MOCK, supabase } from '@/lib/supabase'
import { MOCK_ADS } from '@/lib/mock-data'
import { AdsPageClient } from '@/components/ads-page-client'

export default async function AnunciosPage() {
  const items: AdDetection[] = IS_MOCK
    ? MOCK_ADS
    : ((await supabase!.from('ad_detections').select('*,sources(name,url)').order('detected_at', { ascending: true })).data ?? [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-strong)', margin: '0 0 var(--space-1) 0', letterSpacing: 'var(--tracking-tight)' }}>
          Monitoreo de anuncios
        </h1>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)', margin: 0 }}>
          {IS_MOCK ? 'Datos de ejemplo' : `${items.length} detecciones`}
        </p>
      </div>
      <AdsPageClient items={items} />
    </div>
  )
}

export const dynamic = 'force-dynamic'

import { IS_MOCK, supabase } from '@/lib/supabase'
import { MOCK_NEWS } from '@/lib/mock-data'
import { NewsTableClient } from '@/components/news-table-client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ds/card'

export default async function NoticiasPage() {
  const items = IS_MOCK
    ? MOCK_NEWS
    : ((await supabase!.from('news_detections').select('*,sources(name)').order('detected_at', { ascending: false }).limit(100)).data ?? [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-strong)', margin: '0 0 var(--space-1) 0', letterSpacing: 'var(--tracking-tight)' }}>
          Noticias detectadas
        </h1>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)', margin: 0 }}>
          {IS_MOCK ? 'Datos de ejemplo' : `${items.length} registros hoy`}
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Historial ({items.length})</CardTitle>
        </CardHeader>
        <CardContent style={{ padding: 0 }}>
          <NewsTableClient items={items as never} />
        </CardContent>
      </Card>
    </div>
  )
}

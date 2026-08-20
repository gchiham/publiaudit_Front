export const dynamic = 'force-dynamic'

import { createClient } from '@supabase/supabase-js'
import { ReferenceAd } from '@/lib/supabase'
import { ReferenceAdsClient } from '@/components/reference-ads-client'

async function getReferenceAds(): Promise<ReferenceAd[]> {
  try {
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!,
    )
    const { data } = await client
      .from('reference_ads')
      .select('*')
      .order('created_at', { ascending: false })
    return (data as ReferenceAd[]) ?? []
  } catch {
    return []
  }
}

export default async function BibliotecaPage() {
  const items = await getReferenceAds()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Biblioteca de anuncios</h1>
        <p className="text-slate-500 text-sm mt-1">
          Huellas de audio de referencia para detección automática durante el monitoreo.
        </p>
      </div>
      <ReferenceAdsClient initialItems={items} />
    </div>
  )
}

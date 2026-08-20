import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
)

// GET /api/ads/[id] — detalle + historial de detecciones
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  const { data: ad } = await supabaseAdmin
    .from('reference_ads')
    .select('*')
    .eq('id', id)
    .single()

  if (!ad) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  // Detecciones vinculadas por reference_ad_id O por ad_name (normalizado)
  const { data: detections } = await supabaseAdmin
    .from('ad_detections')
    .select('id, detected_at, detected_at_local, fingerprint_score, evidence_clip_url, sources(name)')
    .or(`reference_ad_id.eq.${id},ad_name.ilike.${ad.name.replace(/\s+/g, '_')}`)
    .eq('detection_method', 'fingerprint')
    .order('detected_at', { ascending: false })
    .limit(20)

  return NextResponse.json({ ad, detections: detections ?? [] })
}

// DELETE /api/ads/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  const { data: existing } = await supabaseAdmin
    .from('reference_ads')
    .select('id')
    .eq('id', id)
    .single()

  if (!existing) {
    return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  }

  const { error } = await supabaseAdmin
    .from('reference_ads')
    .delete()
    .eq('id', id)

  if (error) {
    return NextResponse.json({ error: 'Error al eliminar' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

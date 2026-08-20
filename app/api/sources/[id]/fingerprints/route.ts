import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
)

// GET /api/sources/[id]/fingerprints — huellas asignadas a esta fuente
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  // Todos los reference_ads con flag de si están asignados a esta fuente
  const { data: allAds } = await supabaseAdmin
    .from('reference_ads')
    .select('id, name, advertiser, fingerprint_status, audio_url')
    .eq('fingerprint_status', 'ready')
    .order('name')

  const { data: assigned } = await supabaseAdmin
    .from('source_reference_ads')
    .select('reference_ad_id')
    .eq('source_id', id)

  const assignedIds = new Set((assigned ?? []).map((r: any) => r.reference_ad_id))

  const result = (allAds ?? []).map((ad: any) => ({
    ...ad,
    assigned: assignedIds.has(ad.id),
  }))

  return NextResponse.json(result)
}

// POST /api/sources/[id]/fingerprints — asignar huella
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const { reference_ad_id } = await req.json()

  if (!reference_ad_id) {
    return NextResponse.json({ error: 'reference_ad_id requerido' }, { status: 400 })
  }

  const { error } = await supabaseAdmin
    .from('source_reference_ads')
    .upsert({ source_id: id, reference_ad_id }, { onConflict: 'source_id,reference_ad_id' })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

// DELETE /api/sources/[id]/fingerprints — desasignar huella
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const { reference_ad_id } = await req.json()

  if (!reference_ad_id) {
    return NextResponse.json({ error: 'reference_ad_id requerido' }, { status: 400 })
  }

  const { error } = await supabaseAdmin
    .from('source_reference_ads')
    .delete()
    .eq('source_id', id)
    .eq('reference_ad_id', reference_ad_id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

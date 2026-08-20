import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const maxDuration = 60

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
)

const BUCKET = 'reference-audio'

/**
 * POST /api/ads/register
 *
 * Recibe JSON — el archivo ya fue subido directamente a Supabase Storage
 * por el cliente usando la URL firmada de /api/ads/upload-url.
 *
 * Body: { name: string, advertiser?: string, storagePath: string }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      name?: string
      advertiser?: string
      storagePath?: string
    }

    const { name, advertiser, storagePath } = body

    if (!name?.trim()) {
      return NextResponse.json({ error: 'El nombre del anuncio es requerido' }, { status: 400 })
    }
    if (!storagePath) {
      return NextResponse.json({ error: 'storagePath es requerido' }, { status: 400 })
    }

    const { data: urlData } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(storagePath)

    const { data: row, error: insertError } = await supabaseAdmin
      .from('reference_ads')
      .insert({
        name: name.trim(),
        advertiser: advertiser?.trim() || null,
        audio_url: urlData.publicUrl,
        fingerprint_status: 'pending',
      })
      .select()
      .single()

    if (insertError) {
      console.error('[ads/register] Insert error:', insertError)
      // Limpiar el archivo subido si falla el insert
      await supabaseAdmin.storage.from(BUCKET).remove([storagePath])
      return NextResponse.json(
        { error: `Error al guardar el anuncio: ${insertError.message}` },
        { status: 500 },
      )
    }

    return NextResponse.json(row, { status: 201 })
  } catch (err) {
    console.error('[ads/register] Unexpected error:', err)
    return NextResponse.json(
      { error: `Error interno: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 },
    )
  }
}

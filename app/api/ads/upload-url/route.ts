import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
)

const BUCKET = 'reference-audio'

const ALLOWED_EXTENSIONS = new Set(['mp3', 'wav', 'ogg', 'm4a', 'aac', 'webm', 'mp4'])

async function ensureBucket(): Promise<void> {
  const { error } = await supabaseAdmin.storage.from(BUCKET).list('', { limit: 1 })
  if (error?.message?.includes('not found')) {
    await supabaseAdmin.storage.createBucket(BUCKET, { public: true })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { fileName, adName } = await req.json() as { fileName?: string; adName?: string }

    if (!fileName || !adName?.trim()) {
      return NextResponse.json({ error: 'fileName y adName son requeridos' }, { status: 400 })
    }

    const ext = fileName.split('.').pop()?.toLowerCase() ?? ''
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: `Extensión no permitida: .${ext}. Usa MP3, WAV, OGG o M4A.` },
        { status: 400 },
      )
    }

    await ensureBucket()

    const safeName = adName.trim().replace(/[^a-zA-Z0-9_-]/g, '_')
    const storagePath = `${Date.now()}-${safeName}.${ext}`

    const { data, error } = await supabaseAdmin.storage
      .from(BUCKET)
      .createSignedUploadUrl(storagePath)

    if (error || !data) {
      console.error('[upload-url] Error creando signed URL:', error)
      return NextResponse.json(
        { error: `Error al preparar subida: ${error?.message ?? 'unknown'}` },
        { status: 500 },
      )
    }

    const { data: urlData } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(storagePath)

    return NextResponse.json({
      signedUrl: data.signedUrl,
      token: data.token,
      storagePath,
      publicUrl: urlData.publicUrl,
    })
  } catch (err) {
    console.error('[upload-url] Unexpected error:', err)
    return NextResponse.json(
      { error: `Error interno: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 },
    )
  }
}

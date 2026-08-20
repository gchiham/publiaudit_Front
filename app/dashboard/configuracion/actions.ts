'use server'
import { createServerClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

export async function deleteAdDetection(id: string) {
  const supabase = createServerClient()
  await supabase.from('ad_detections').delete().eq('id', id)
  revalidatePath('/dashboard/anuncios')
}

export async function updateTopics(sourceId: string, topics: { temas: string[], excluir: string[] }) {
  const supabase = createServerClient()
  await supabase.from('sources').update({ topics }).eq('id', sourceId)
  revalidatePath('/dashboard/configuracion')
  revalidatePath('/dashboard/fuentes')
}

export interface Ad {
  id: string
  nombre: string
  descripcion: string
  palabras_clave: string[]
}

export async function updateAds(sourceId: string, anuncios: Ad[]) {
  const supabase = createServerClient()
  await supabase.from('sources').update({ ads: { anuncios } }).eq('id', sourceId)
  revalidatePath('/dashboard/configuracion')
  revalidatePath('/dashboard/fuentes')
}

export async function updateTopicsForActiveSources(topics: { temas: string[], excluir: string[] }) {
  const supabase = createServerClient()
  await supabase.from('sources').update({ topics }).eq('active', true)
  revalidatePath('/dashboard/configuracion')
  revalidatePath('/dashboard/fuentes')
}

export async function updateAdsForActiveSources(anuncios: Ad[]) {
  const supabase = createServerClient()
  await supabase.from('sources').update({ ads: { anuncios } }).eq('active', true)
  revalidatePath('/dashboard/configuracion')
  revalidatePath('/dashboard/fuentes')
}

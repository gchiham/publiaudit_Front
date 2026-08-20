'use server'

import { revalidatePath } from 'next/cache'
import { createServerClient } from '@/lib/supabase-server'

export async function toggleSourceActive(id: string, active: boolean): Promise<void> {
  const supabase = createServerClient()
  await supabase
    .from('sources')
    .update({ active })
    .eq('id', id)
  revalidatePath('/dashboard/fuentes')
}

export async function createSource(data: {
  name: string
  url: string
  type: 'youtube' | 'radio' | 'stream'
  segment_minutes: number
  total_minutes: number
}): Promise<void> {
  const supabase = createServerClient()
  await supabase.from('sources').insert({
    name: data.name,
    url: data.url,
    type: data.type,
    segment_minutes: data.segment_minutes,
    total_minutes: data.total_minutes,
    active: false,
    monitoring_status: 'idle',
    heartbeat_at: null,
  })
  revalidatePath('/dashboard/fuentes')
}

export async function deleteSource(id: string): Promise<void> {
  const supabase = createServerClient()
  await supabase.from('sources').delete().eq('id', id)
  revalidatePath('/dashboard/fuentes')
}

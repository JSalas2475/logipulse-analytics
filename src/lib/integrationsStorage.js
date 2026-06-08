import { supabase } from './supabase'

const PLATFORMS = ['tms', 'wms', 'edi', 'erp']

export async function getIntegraciones(empresa_id) {
  if (!empresa_id) return []
  const { data } = await supabase
    .from('empresa_integraciones')
    .select('*')
    .eq('empresa_id', empresa_id)
    .in('plataforma', PLATFORMS)
  return data ?? []
}

export async function upsertIntegracion(datos) {
  const { data: existing } = await supabase
    .from('empresa_integraciones')
    .select('id')
    .eq('empresa_id', datos.empresa_id)
    .eq('plataforma', datos.plataforma)
    .maybeSingle()

  if (existing) {
    return supabase.from('empresa_integraciones').update(datos).eq('id', existing.id)
  }
  return supabase.from('empresa_integraciones').insert(datos)
}

export { PLATFORMS }

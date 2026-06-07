/**
 * Capa de acceso a datos — Módulo de Marketing.
 * Tablas: empresa_integraciones, campanas_contenido, piezas_contenido, chat_guiones
 */
import { supabase } from './supabase'

/* ════════════════════════════════
   INTEGRACIONES DE PLATAFORMAS
════════════════════════════════ */

export async function getIntegraciones(empresa_id) {
  const { data } = await supabase
    .from('empresa_integraciones')
    .select('*')
    .eq('empresa_id', empresa_id)
  return data ?? []
}

export async function getIntegracionByPlataforma(empresa_id, plataforma) {
  const { data } = await supabase
    .from('empresa_integraciones')
    .select('*')
    .eq('empresa_id', empresa_id)
    .eq('plataforma', plataforma)
    .maybeSingle()
  return data ?? null
}

export async function upsertIntegracion(datos) {
  const existing = await getIntegracionByPlataforma(datos.empresa_id, datos.plataforma)
  if (existing) {
    const { error } = await supabase
      .from('empresa_integraciones')
      .update(datos)
      .eq('id', existing.id)
    return { data: { ...existing, ...datos }, error }
  }
  const { data, error } = await supabase
    .from('empresa_integraciones')
    .insert(datos)
    .select()
    .single()
  return { data, error }
}

/* ════════════════════════════════
   CAMPAÑAS DE CONTENIDO
════════════════════════════════ */

export async function getCampanas(empresa_id) {
  const { data } = await supabase
    .from('campanas_contenido')
    .select('*')
    .eq('empresa_id', empresa_id)
    .order('created_at', { ascending: false })
  return data ?? []
}

export async function getCampanaById(id) {
  const { data } = await supabase
    .from('campanas_contenido')
    .select('*')
    .eq('id', id)
    .single()
  return data ?? null
}

export async function saveCampana(campana) {
  const { data, error } = await supabase
    .from('campanas_contenido')
    .insert(campana)
    .select()
    .single()
  return { data, error }
}

export async function updateCampana(id, cambios) {
  const { error } = await supabase
    .from('campanas_contenido')
    .update(cambios)
    .eq('id', id)
  return { error }
}

/* ════════════════════════════════
   PIEZAS DE CONTENIDO
════════════════════════════════ */

export async function getPiezasByCampana(campana_id) {
  const { data } = await supabase
    .from('piezas_contenido')
    .select('*')
    .eq('campana_id', campana_id)
    .order('fecha_publicacion', { ascending: true })
  return data ?? []
}

export async function getPiezasByEmpresa(empresa_id, desde, hasta) {
  let query = supabase
    .from('piezas_contenido')
    .select('*, campanas_contenido(nombre, tema_principal)')
    .eq('empresa_id', empresa_id)
  if (desde) query = query.gte('fecha_publicacion', desde)
  if (hasta) query = query.lte('fecha_publicacion', hasta)
  const { data } = await query.order('fecha_publicacion', { ascending: true })
  return data ?? []
}

export async function savePiezas(piezas) {
  const { data, error } = await supabase
    .from('piezas_contenido')
    .insert(piezas)
    .select()
  return { data, error }
}

export async function updatePieza(id, cambios) {
  const { error } = await supabase
    .from('piezas_contenido')
    .update(cambios)
    .eq('id', id)
  return { error }
}

export async function deletePieza(id) {
  const { error } = await supabase
    .from('piezas_contenido')
    .delete()
    .eq('id', id)
  return { error }
}

export async function deletePiezasByCampana(campana_id) {
  const { error } = await supabase
    .from('piezas_contenido')
    .delete()
    .eq('campana_id', campana_id)
  return { error }
}

/* ════════════════════════════════
   TIPOS DE CONTENIDO (por empresa)
════════════════════════════════ */

export async function getTiposContenido(empresa_id) {
  const { data } = await supabase
    .from('tipos_contenido')
    .select('*')
    .eq('empresa_id', empresa_id)
    .order('created_at', { ascending: true })
  return data ?? []
}

export async function saveTipoContenido(tipo) {
  const { data, error } = await supabase
    .from('tipos_contenido')
    .insert(tipo)
    .select()
    .single()
  return { data, error }
}

export async function saveTiposContenido(tipos) {
  const { data, error } = await supabase
    .from('tipos_contenido')
    .insert(tipos)
    .select()
  return { data, error }
}

/* ════════════════════════════════
   KPIs PARA DASHBOARD
════════════════════════════════ */

export async function getKPIsMarketing(empresa_id) {
  const ahora = new Date()
  const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1).toISOString()
  const finMes    = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59).toISOString()

  // Lunes de la semana actual
  const lunesActual = new Date(ahora)
  const dia = lunesActual.getDay()
  const diff = lunesActual.getDate() - dia + (dia === 0 ? -6 : 1)
  lunesActual.setDate(diff)
  lunesActual.setHours(0, 0, 0, 0)

  const [campanasRes, piezasMesRes, intRes, proximaRes] = await Promise.all([
    supabase
      .from('campanas_contenido')
      .select('id')
      .eq('empresa_id', empresa_id)
      .in('estado', ['borrador', 'en_produccion', 'publicando'])
      .gte('semana_inicio', lunesActual.toISOString().split('T')[0]),
    supabase
      .from('piezas_contenido')
      .select('id')
      .eq('empresa_id', empresa_id)
      .eq('estado', 'publicado')
      .gte('fecha_publicacion', inicioMes)
      .lte('fecha_publicacion', finMes),
    supabase
      .from('empresa_integraciones')
      .select('plataforma')
      .eq('empresa_id', empresa_id)
      .eq('activa', true),
    supabase
      .from('piezas_contenido')
      .select('fecha_publicacion, tipo, plataformas')
      .eq('empresa_id', empresa_id)
      .in('estado', ['pendiente', 'listo'])
      .gte('fecha_publicacion', ahora.toISOString())
      .order('fecha_publicacion', { ascending: true })
      .limit(1),
  ])

  return {
    campanasActivas:    campanasRes.data?.length ?? 0,
    piezasPublicadas:   piezasMesRes.data?.length ?? 0,
    redesConectadas:    intRes.data?.length ?? 0,
    proximaPublicacion: proximaRes.data?.[0] ?? null,
  }
}

/* ════════════════════════════════
   CHAT DE GUIONES (AI)
════════════════════════════════ */

export async function getChatGuiones(campana_id) {
  const { data } = await supabase
    .from('chat_guiones')
    .select('*')
    .eq('campana_id', campana_id)
    .order('created_at', { ascending: true })
  return data ?? []
}

export async function saveMensaje(mensaje) {
  const { data, error } = await supabase
    .from('chat_guiones')
    .insert(mensaje)
    .select()
    .single()
  return { data, error }
}

/* ════════════════════════════════
   STORAGE — CLOUDINARY (videos)
   SUPABASE  — imágenes pequeñas
════════════════════════════════ */

const CLOUD_NAME     = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET  = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`

/**
 * Sube cualquier archivo a Cloudinary.
 * Retorna { url, public_id, error }
 * Acepta videos de cualquier tamaño — sin límite de 50 MB.
 */
const CHUNK_SIZE = 50 * 1024 * 1024 // 50 MB por chunk

/**
 * Sube archivo a Cloudinary usando chunked upload.
 * Soporta videos de hasta 5 GB en el free tier.
 * onProgress(0-100) — callback opcional para mostrar progreso.
 */
export async function subirArchivo(empresa_id, campana_id, _pieza_id, archivo, onProgress) {
  const totalSize     = archivo.size
  const uploadId      = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

  try {
    let start    = 0
    let lastData = null

    while (start < totalSize) {
      const end   = Math.min(start + CHUNK_SIZE, totalSize)
      const chunk = archivo.slice(start, end)

      const form = new FormData()
      form.append('file', chunk, archivo.name)
      form.append('upload_preset', UPLOAD_PRESET)
      form.append('tags', `empresa_${empresa_id},campana_${campana_id}`)

      const res = await fetch(CLOUDINARY_URL, {
        method: 'POST',
        headers: {
          'X-Unique-Upload-Id': uploadId,
          'Content-Range':      `bytes ${start}-${end - 1}/${totalSize}`,
        },
        body: form,
      })

      // 200 = chunk aceptado, 412 = chunk incompleto (esperar más) — ambos OK
      if (!res.ok && res.status !== 412) {
        const err = await res.json().catch(() => ({}))
        return { url: null, error: { message: err?.error?.message ?? `HTTP ${res.status}` } }
      }

      lastData = await res.json().catch(() => null)
      onProgress?.(Math.round((end / totalSize) * 100))
      start = end
    }

    return { url: lastData?.secure_url ?? null, public_id: lastData?.public_id ?? null, error: null }
  } catch (err) {
    return { url: null, public_id: null, error: { message: err.message ?? 'Error de red' } }
  }
}

/* Mantener compatibilidad — ya no necesaria pero no rompe nada */
export async function ensureBucket() {}

/* ════════════════════════════════
   CONTEXTO IA (perfil de empresa)
════════════════════════════════ */

export async function getContextoIA(empresa_id) {
  if (!empresa_id) return null
  const { data } = await supabase
    .from('empresas')
    .select('contexto_ia')
    .eq('id', empresa_id)
    .single()
  return data?.contexto_ia ?? {}
}

export async function saveContextoIA(empresa_id, contexto) {
  const { error } = await supabase
    .from('empresas')
    .update({ contexto_ia: contexto })
    .eq('id', empresa_id)
  return { error }
}

/* ════════════════════════════════
   CRM — LEADS
════════════════════════════════ */

export async function getLeads(empresa_id) {
  const { data } = await supabase
    .from('crm_leads')
    .select('*')
    .eq('empresa_id', empresa_id)
    .order('created_at', { ascending: true })
  return data ?? []
}

export async function saveLead(lead) {
  const { data, error } = await supabase
    .from('crm_leads')
    .insert(lead)
    .select()
    .single()
  return { data, error }
}

export async function updateLead(id, cambios) {
  const { data, error } = await supabase
    .from('crm_leads')
    .update(cambios)
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

export async function deleteLead(id) {
  const { error } = await supabase
    .from('crm_leads')
    .delete()
    .eq('id', id)
  return { error }
}

export async function seedLeadsDemo(empresa_id) {
  const { data: existing } = await supabase
    .from('crm_leads')
    .select('id')
    .eq('empresa_id', empresa_id)
    .limit(1)
  if (existing?.length > 0) return

  const leads = DEMO_LEADS_SEED.map(l => ({ ...l, empresa_id }))
  await supabase.from('crm_leads').insert(leads)
}

const DEMO_LEADS_SEED = [
  { nombre: 'NorthLine Freight Co.', empresa_contacto: 'NorthLine Freight Co.', contacto_nombre: 'Sarah Chen', etapa: 'New', prioridad: 'High', estado: 'Pending', vendedor: 'Demo Analyst' },
  { nombre: 'GulfFreight Logistics', empresa_contacto: 'GulfFreight Logistics', contacto_nombre: 'Marcus Webb', etapa: 'Partners', prioridad: 'Medium', estado: 'Pending', vendedor: 'Demo Analyst' },
  { nombre: 'Midwest DC Partners', empresa_contacto: 'Midwest DC Partners', contacto_nombre: null, etapa: 'Seguimiento constante', prioridad: 'Medium', estado: 'Pending', vendedor: 'Demo Analyst' },
  { nombre: 'Pacific Rim Carriers', empresa_contacto: 'Pacific Rim Carriers', contacto_nombre: 'Elena Ruiz', etapa: 'Proposition', prioridad: 'High', estado: 'Pending', vendedor: 'Demo Analyst' },
  { nombre: 'Summit Transport LLC', empresa_contacto: 'Summit Transport LLC', contacto_nombre: 'James Holt', etapa: 'Won', prioridad: 'Very High', estado: 'Won', vendedor: 'Demo Analyst' },
]

/* ════════════════════════════════
   HELPERS DE CALENDARIO
════════════════════════════════ */

/**
 * Genera las piezas de contenido del calendario semanal por defecto.
 * semana_inicio: lunes de la semana (Date o string ISO)
 * El ciclo de publicación va de Viernes (semana_inicio + 4) a Jueves siguiente (+10).
 */
export function generarPiezasDefault(semana_inicio, empresa_id, campana_id) {
  const lunes = new Date(semana_inicio)

  const addDays = (base, days) => {
    const d = new Date(base)
    d.setDate(d.getDate() + days)
    return d
  }

  const setHour = (date, hour) => {
    const d = new Date(date)
    d.setHours(hour, 0, 0, 0)
    return d
  }

  const dias = {
    viernes:  addDays(lunes, 4),
    sabado:   addDays(lunes, 5),
    domingo:  addDays(lunes, 6),
    lunes2:   addDays(lunes, 7),
    martes:   addDays(lunes, 8),
    miercoles: addDays(lunes, 9),
    jueves:   addDays(lunes, 10),
  }

  const piezas = []
  const add = (tipo, plataformas, dia, hora) => {
    piezas.push({
      campana_id,
      empresa_id,
      tipo,
      plataformas,
      fecha_publicacion: setHour(dias[dia], hora).toISOString(),
      estado: 'pendiente',
    })
  }

  // Instagram / TikTok
  add('LQDedu',     ['instagram'], 'viernes',   11)
  add('PostSPLF',   ['instagram'], 'viernes',   11)
  add('Carrusel',   ['instagram'], 'viernes',   18)
  add('LQDedu',     ['instagram'], 'sabado',    11)
  add('PostSPLF',   ['instagram'], 'sabado',    11)
  add('LQDlive',    ['instagram'], 'sabado',    18)
  add('LQDtierlist',['instagram'], 'domingo',   11)
  add('Carrusel',   ['instagram'], 'domingo',   18)
  add('LQDhist',    ['instagram'], 'lunes2',    11)
  add('LQDlive',    ['instagram'], 'martes',    11)
  add('Carrusel',   ['instagram'], 'martes',    18)
  add('LQDedu',     ['instagram'], 'miercoles', 11)
  add('LQDnews',    ['instagram'], 'miercoles', 18)
  add('LQDseries',  ['instagram'], 'jueves',    11)
  add('PostSPLF',   ['instagram'], 'jueves',    11)
  add('LQDhist',    ['instagram'], 'jueves',    18)

  // YouTube
  add('LQDedu',     ['youtube'],   'viernes',   11)
  add('LQDedu',     ['youtube'],   'sabado',    11)
  add('LQDlive',    ['youtube'],   'sabado',    18)
  add('LQDhist',    ['youtube'],   'lunes2',    11)
  add('LQDfail',    ['youtube'],   'lunes2',    18)
  add('LQDedu',     ['youtube'],   'miercoles', 11)
  add('LQDnews',    ['youtube'],   'miercoles', 18)
  add('longform',   ['youtube'],   'jueves',    11)

  // LinkedIn
  add('Carrusel',   ['linkedin'],  'viernes',   11)
  add('LQDedu',     ['linkedin'],  'sabado',    11)
  add('Carrusel',   ['linkedin'],  'domingo',   11)
  add('LQDhist',    ['linkedin'],  'lunes2',    11)
  add('Carrusel',   ['linkedin'],  'martes',    11)
  add('LQDnews',    ['linkedin'],  'miercoles', 11)
  add('LQDedu',     ['linkedin'],  'jueves',    11)

  return piezas
}

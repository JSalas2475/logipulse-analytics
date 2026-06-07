/**
 * prospectingStorage.js
 * CRUD para prospectos y outreach_logs en Supabase.
 * Búsqueda via Serper.dev (proxy /api/serper).
 * WhatsApp via Green API (proxy /api/greenapi).
 */
import { supabase } from './supabase'

const SERPER_ENABLED = Boolean(import.meta.env.VITE_SERPER_API_KEY)
// Google CSE ahora va por la Edge Function `search-cse`, activa siempre que
// existan secrets configurados en Supabase (no necesitamos verificar el cliente).
const CSE_ENABLED = true

/** Obtiene credenciales de WhatsApp (Green API) desde empresa_integraciones en Supabase */
export async function getWhatsAppCredentials(empresa_id) {
  if (!empresa_id) return null
  const { data } = await supabase
    .from('empresa_integraciones')
    .select('api_key, access_token, activa')
    .eq('empresa_id', empresa_id)
    .eq('plataforma', 'whatsapp')
    .single()
  if (!data?.activa || !data.api_key || !data.access_token) return null
  return { instance_id: data.api_key, token: data.access_token }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Construye query Google para perfiles LinkedIn */
function buildQuery(filtros) {
  const p = ['site:linkedin.com/in']
  if (filtros.cargo)    p.push(`"${filtros.cargo}"`)
  if (filtros.empresa)  p.push(`"${filtros.empresa}"`)
  if (filtros.industria) p.push(filtros.industria)
  if (filtros.ubicacion) p.push(`"${filtros.ubicacion}"`)
  if (filtros.keywords) p.push(filtros.keywords)
  return p.join(' ')
}

/**
 * Parsea un resultado de Serper a Prospecto.
 * Título típico: "Ana García - Directora de MKT en Grupo Tracsa | LinkedIn"
 */
function parseItem(item, query) {
  const title   = (item.title ?? '').replace(/\s*\|?\s*LinkedIn\s*$/i, '').trim()
  const snippet = item.snippet ?? ''

  // Separar por " - " : "Nombre - Cargo en Empresa"
  const dashIdx = title.indexOf(' - ')
  const nombre  = dashIdx > -1 ? title.slice(0, dashIdx).trim() : title

  let cargo = '', empresa = ''
  if (dashIdx > -1) {
    const resto  = title.slice(dashIdx + 3).trim()
    const enIdx  = resto.search(/ (en|at|@) /i)
    if (enIdx > -1) {
      cargo   = resto.slice(0, enIdx).trim()
      empresa = resto.slice(enIdx).replace(/^(en|at|@)\s*/i, '').trim()
    } else {
      cargo = resto
    }
  }

  // Ubicación: primera parte del snippet antes de "·"
  const ubicacion = snippet.split('·')[0].trim()

  return {
    id:          crypto.randomUUID(),
    nombre:      nombre || 'Sin nombre',
    cargo,
    empresa,
    ubicacion,
    linkedin_url: item.link ?? '',
    email:        null,
    telefono:     null,
    fuente:       'serper',
    query_usada:  query,
    snippet,
    _guardado:    false,
  }
}

/** Datos demo cuando no hay API key de Serper */
function getMock(filtros) {
  const base = [
    { nombre: 'Carlos Martínez',    cargo: 'CEO',                    empresa: 'Grupo Industrial MTY',   ubicacion: 'Monterrey, N.L.',        linkedin_url: 'https://linkedin.com/in/carlos-martinez-mty',    industria: 'Manufactura'  },
    { nombre: 'Ana Rodríguez',      cargo: 'Directora Comercial',    empresa: 'TechSol México',          ubicacion: 'Ciudad de México',        linkedin_url: 'https://linkedin.com/in/ana-rodriguez-techsol',  industria: 'Tecnología'   },
    { nombre: 'Jorge Herrera',      cargo: 'Director de Operaciones', empresa: 'LogisMx',                ubicacion: 'Guadalajara, Jal.',       linkedin_url: 'https://linkedin.com/in/jorge-herrera-logis',    industria: 'Logística'    },
    { nombre: 'Laura Vázquez',      cargo: 'CFO',                    empresa: 'Financiera del Norte',   ubicacion: 'Monterrey, N.L.',        linkedin_url: 'https://linkedin.com/in/laura-vazquez-fin',      industria: 'Finanzas'     },
    { nombre: 'Miguel Torres',      cargo: 'Gerente General',        empresa: 'Constructora Torres',    ubicacion: 'San Pedro Garza García', linkedin_url: 'https://linkedin.com/in/miguel-torres-const',    industria: 'Construcción' },
    { nombre: 'Patricia Luna',      cargo: 'Marketing Manager',      empresa: 'BrandMX',                ubicacion: 'Ciudad de México',        linkedin_url: 'https://linkedin.com/in/patricia-luna-brand',    industria: 'Marketing'    },
    { nombre: 'Roberto Salinas',    cargo: 'CTO',                    empresa: 'DevFactory',             ubicacion: 'Monterrey, N.L.',        linkedin_url: 'https://linkedin.com/in/roberto-salinas-dev',    industria: 'Tecnología'   },
    { nombre: 'Sofía Garza',        cargo: 'Directora de RH',        empresa: 'TalentoMX',              ubicacion: 'Nuevo León',              linkedin_url: 'https://linkedin.com/in/sofia-garza-talento',    industria: 'RH'           },
    { nombre: 'Diego Reyes',        cargo: 'VP de Ventas',           empresa: 'SalesPro México',        ubicacion: 'Querétaro',              linkedin_url: 'https://linkedin.com/in/diego-reyes-sales',      industria: 'Ventas'       },
    { nombre: 'Valentina Cruz',     cargo: 'Directora de Finanzas',  empresa: 'CapitalSur',             ubicacion: 'Guadalajara, Jal.',       linkedin_url: 'https://linkedin.com/in/valentina-cruz-cap',     industria: 'Finanzas'     },
  ]
  const f = filtros
  return base
    .filter(m => {
      if (f.cargo     && !m.cargo.toLowerCase().includes(f.cargo.toLowerCase()))           return false
      if (f.ubicacion && !m.ubicacion.toLowerCase().includes(f.ubicacion.toLowerCase()))   return false
      if (f.industria && !m.industria?.toLowerCase().includes(f.industria.toLowerCase()))  return false
      if (f.empresa   && !m.empresa.toLowerCase().includes(f.empresa.toLowerCase()))       return false
      if (f.keywords  && ![m.cargo, m.empresa, m.industria].join(' ').toLowerCase().includes(f.keywords.toLowerCase())) return false
      return true
    })
    .map(m => ({ ...m, id: crypto.randomUUID(), email: null, telefono: null, fuente: 'demo', query_usada: '', snippet: '', _guardado: false }))
}

// ─── Scraping / Búsqueda ─────────────────────────────────────────────────────

/**
 * Búsqueda via Google Custom Search Engine.
 * Pasa por la Edge Function `search-cse` que tiene GOOGLE_API_KEY y GOOGLE_CSE_ID
 * en su entorno (las keys nunca salen del backend).
 */
async function buscarConGoogleCSE(filtros) {
  const query = buildQuery(filtros)

  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) throw new Error('No hay sesión activa')

  const res = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/search-cse`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'apikey':        import.meta.env.VITE_SUPABASE_ANON_KEY,
        'content-type':  'application/json',
      },
      body: JSON.stringify({ q: query, num: 10, gl: 'mx', hl: 'es' }),
    },
  )
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `Google CSE error ${res.status}`)
  }
  const data = await res.json()
  return (data.items ?? [])
    .filter(r => r.link?.includes('linkedin.com/in/'))
    .map(r => parseItem({ title: r.title, link: r.link, snippet: r.snippet }, query))
}

/** Búsqueda via Serper.dev (fallback de pago) */
async function buscarConSerper(filtros) {
  const query = buildQuery(filtros)
  const res = await fetch('/api/serper/search', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ q: query, num: 20, gl: 'mx', hl: 'es' }),
  })
  if (!res.ok) throw new Error(`Error Serper ${res.status}`)
  const data = await res.json()
  return (data.organic ?? [])
    .filter(r => r.link?.includes('linkedin.com/in/'))
    .map(r => parseItem(r, query))
}

export async function buscarProspectos(filtros) {
  // Prioridad: Google CSE (gratis) → Serper (pago) → Demo
  if (CSE_ENABLED)    return buscarConGoogleCSE(filtros)
  if (SERPER_ENABLED) return buscarConSerper(filtros)
  return getMock(filtros)
}

// ─── CRUD Prospectos ─────────────────────────────────────────────────────────

export async function getProspectos(empresa_id) {
  return supabase
    .from('prospectos')
    .select('*')
    .eq('empresa_id', empresa_id)
    .order('created_at', { ascending: false })
}

export async function saveProspecto(empresa_id, prospecto) {
  const { id, _guardado, _snippet, snippet, query_usada, industria, fuente, ...rest } = prospecto
  return supabase
    .from('prospectos')
    .insert({ ...rest, empresa_id, fuente: fuente ?? 'manual', query_usada: query_usada ?? null, snippet: snippet ?? null })
    .select()
    .single()
}

export async function updateProspecto(id, cambios) {
  return supabase.from('prospectos').update(cambios).eq('id', id)
}

export async function deleteProspecto(id) {
  return supabase.from('prospectos').delete().eq('id', id)
}

// ─── WhatsApp — Green API ─────────────────────────────────────────────────────

// ─── WhatsApp — Green API ─────────────────────────────────────────────────────

/** Normaliza teléfono a "521234567890@c.us" */
function normalizarPhone(telefono) {
  const digits = telefono.replace(/\D/g, '')
  const num    = digits.length === 10 ? `52${digits}` : digits
  return `${num}@c.us`
}

/**
 * Envía mensaje de WhatsApp via Green API.
 * Lee las credenciales desde empresa_integraciones (Supabase) para el empresa_id dado.
 */
export async function sendWhatsApp(telefono, mensaje, empresa_id) {
  const creds = await getWhatsAppCredentials(empresa_id)
  if (!creds) {
    throw new Error('WhatsApp no configurado — ve a Integraciones y configura Green API')
  }
  const chatId = normalizarPhone(telefono)
  const res = await fetch(
    `/api/greenapi/waInstance${creds.instance_id}/sendMessage/${creds.token}`,
    {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ chatId, message: mensaje }),
    }
  )
  const body = await res.json().catch(() => ({}))
  if (!res.ok || body.error) throw new Error(body.error ?? `Green API error ${res.status}`)
  return body
}

/** Abre LinkedIn messaging en nueva pestaña (API de LinkedIn no permite mensajes programáticos) */
export function abrirLinkedIn(linkedinUrl) {
  window.open(linkedinUrl, '_blank', 'noopener,noreferrer')
}

/** Abre cliente de correo con mailto */
export function abrirEmail(email, asunto, cuerpo) {
  const params = new URLSearchParams({ subject: asunto, body: cuerpo })
  window.open(`mailto:${email}?${params}`, '_blank')
}

// ─── Outreach logs ────────────────────────────────────────────────────────────

export async function saveOutreachLog(empresa_id, prospecto_id, canal, mensaje, estado = 'enviado', extra = {}) {
  try {
    return await supabase
      .from('outreach_logs')
      .insert({ empresa_id, prospecto_id, canal, mensaje, estado, ...extra })
  } catch {
    // silencioso si la tabla aún no existe
  }
}

export async function getOutreachLogs(prospecto_id) {
  return supabase
    .from('outreach_logs')
    .select('*')
    .eq('prospecto_id', prospecto_id)
    .order('created_at', { ascending: false })
}

// ─── Personalización de mensajes ─────────────────────────────────────────────

export function personalizarMensaje(template, prospecto) {
  return template
    .replace(/\{\{nombre\}\}/gi,    prospecto.nombre   ?? '')
    .replace(/\{\{cargo\}\}/gi,     prospecto.cargo    ?? '')
    .replace(/\{\{empresa\}\}/gi,   prospecto.empresa  ?? '')
    .replace(/\{\{ubicacion\}\}/gi, prospecto.ubicacion ?? '')
}

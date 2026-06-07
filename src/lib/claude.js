/**
 * Utilidad centralizada para llamar a Claude.
 * Las llamadas pasan por la Edge Function `ai-claude`, que añade la
 * ANTHROPIC_API_KEY desde el backend. El bundle del navegador nunca
 * ve la key real.
 */
import { supabase } from './supabase'

const CLAUDE_URL    = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-claude`
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY

export const HAIKU  = 'claude-haiku-4-5-20251001'   // económico — chat, captions, resúmenes
export const SONNET = 'claude-sonnet-4-6'            // reservar solo para tareas de alta complejidad

/**
 * Construye el system prompt inyectando el contexto de la empresa al inicio.
 * contexto_ia: { descripcion, servicios, audiencia, tono } guardado en la tabla empresas.
 */
export function withEmpresaContext(baseSystem = '', contexto_ia) {
  if (!contexto_ia) return baseSystem
  const { descripcion, servicios, audiencia, tono } = contexto_ia

  const lineas = []
  if (descripcion) lineas.push(`Empresa: ${descripcion}`)
  if (servicios)   lineas.push(`Servicios: ${servicios}`)
  if (audiencia)   lineas.push(`Audiencia objetivo: ${audiencia}`)
  if (tono)        lineas.push(`Tono de comunicación: ${tono}`)

  if (!lineas.length) return baseSystem
  return `[CONTEXTO DE EMPRESA]\n${lineas.join('\n')}\n\n${baseSystem}`
}

async function getAuthHeader() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) {
    throw new Error('No hay sesión activa')
  }
  return `Bearer ${session.access_token}`
}

/**
 * @param {Array<{role:'user'|'assistant', content:string}>} messages
 * @param {{ system?: string, model?: string, max_tokens?: number }} opts
 * @returns {Promise<string>}
 */
export async function claude(messages, { system, model = HAIKU, max_tokens = 300 } = {}) {
  const body = { model, max_tokens, messages }
  if (system) body.system = system

  const res = await fetch(CLAUDE_URL, {
    method: 'POST',
    headers: {
      'Authorization': await getAuthHeader(),
      'apikey':        SUPABASE_ANON,
      'content-type':  'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error?.message ?? `Claude ${res.status}`)
  }

  const data = await res.json()
  return data.content?.[0]?.text?.trim() ?? ''
}

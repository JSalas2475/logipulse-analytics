/**
 * AI client — Google Gemini via Edge Function `ai-gemini`.
 * GEMINI_API_KEY lives in Supabase secrets, never in the bundle.
 */
import { supabase } from './supabase'

const AI_URL        = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-gemini`
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Modelos con cuota free tier activa en Google AI Studio (2026) */
export const GEMINI_FLASH = 'gemini-2.5-flash'
export const GEMINI_FLASH_LITE = 'gemini-2.5-flash-lite'

/**
 * Builds the system prompt by injecting company logistics context.
 */
export function withEmpresaContext(baseSystem = '', contexto_ia) {
  if (!contexto_ia) return baseSystem
  const {
    descripcion,
    flota,
    lanes,
    carriers,
    compliance,
    tono,
    servicios,
    audiencia,
  } = contexto_ia

  const lines = []
  if (descripcion) lines.push(`Operation: ${descripcion}`)
  if (flota || servicios) lines.push(`Fleet / modes: ${flota || servicios}`)
  if (lanes || audiencia) lines.push(`Lanes / corridors: ${lanes || audiencia}`)
  if (carriers) lines.push(`Key carriers: ${carriers}`)
  if (compliance) lines.push(`Compliance / customs: ${compliance}`)
  if (tono) lines.push(`Response tone: ${tono}`)

  if (!lines.length) return baseSystem
  return `[COMPANY LOGISTICS CONTEXT]\n${lines.join('\n')}\n\n${baseSystem}`
}

async function getAuthHeader() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) {
    throw new Error('No active session')
  }
  return `Bearer ${session.access_token}`
}

/**
 * @param {Array<{role:'user'|'assistant', content:string}>} messages
 * @param {{ system?: string, model?: string, max_tokens?: number }} opts
 * @returns {Promise<string>}
 */
export async function chat(messages, { system, model = GEMINI_FLASH, max_tokens = 2048 } = {}) {
  const res = await fetch(AI_URL, {
    method: 'POST',
    headers: {
      'Authorization': await getAuthHeader(),
      'apikey':        SUPABASE_ANON,
      'content-type':  'application/json',
    },
    body: JSON.stringify({ model, max_tokens, messages, system }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const msg = typeof err.error === 'string' ? err.error : err.error?.message
    throw new Error(msg ?? `Gemini ${res.status}`)
  }

  const data = await res.json()
  return data.content?.[0]?.text?.trim() ?? ''
}

/** @deprecated Use chat() — compatibility alias */
export const claude = chat

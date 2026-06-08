import { createClient } from '@supabase/supabase-js'

const URL  = import.meta.env.VITE_SUPABASE_URL?.trim()
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

const PLACEHOLDER_URL = 'YOUR_PROJECT_REF'
const PLACEHOLDER_KEY = 'your_anon_key_here'

/** True when Vite env vars are set to real Supabase credentials */
export const isSupabaseConfigured = Boolean(
  URL &&
  ANON &&
  !URL.includes(PLACEHOLDER_URL) &&
  ANON !== PLACEHOLDER_KEY &&
  URL.startsWith('https://'),
)

/**
 * Cliente Supabase — solo se crea si hay credenciales válidas.
 * Sin .env.local la app muestra EnvSetupScreen en lugar de crashear.
 */
export const supabase = isSupabaseConfigured
  ? createClient(URL, ANON, { auth: { storageKey: 'sb-user-auth' } })
  : null

export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase no configurado. Copia .env.example → .env.local y define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.',
    )
  }
  return supabase
}

import { loadEnv } from 'vite'

/** Read VITE_* from process.env (CI) or .env.local (local dev) */
function getViteEnv(key) {
  const fromProcess = process.env[key]?.trim()
  if (fromProcess) return fromProcess
  const fromFile = loadEnv('development', process.cwd(), '')[key]?.trim()
  return fromFile ?? ''
}

export function getSupabaseCredentials() {
  return {
    url: getViteEnv('VITE_SUPABASE_URL'),
    anon: getViteEnv('VITE_SUPABASE_ANON_KEY'),
  }
}

/** Mirrors src/lib/supabase.js isSupabaseConfigured for Playwright / CI */
export function hasSupabaseEnv() {
  const { url, anon } = getSupabaseCredentials()
  return Boolean(
    url &&
    anon &&
    !url.includes('YOUR_PROJECT_REF') &&
    anon !== 'your_anon_key_here' &&
    url.startsWith('https://'),
  )
}

export function getWebServerEnv() {
  const base = { ...process.env }
  const keys = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_SUPERADMIN_EMAIL',
    'VITE_APP_VERSION',
    'VITE_APP_NAME',
  ]
  for (const key of keys) {
    const value = getViteEnv(key)
    if (value) base[key] = value
  }
  if (!base.VITE_APP_VERSION) base.VITE_APP_VERSION = '1.0.0-capstone'
  if (!base.VITE_APP_NAME) base.VITE_APP_NAME = 'LogiPulse Analytics'
  return base
}

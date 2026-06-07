import { createClient } from '@supabase/supabase-js'

const URL  = import.meta.env.VITE_SUPABASE_URL
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY

// Cliente único — autenticación de usuarios + queries protegidas por RLS.
// Las operaciones admin (crear usuarios, empresas, etc.) pasan por las
// Edge Functions (admin-empresas, admin-usuarios) que tienen SERVICE_ROLE
// en su entorno. La SERVICE_ROLE_KEY ya NO existe en el bundle del navegador.
export const supabase = createClient(URL, ANON, {
  auth: { storageKey: 'sb-user-auth' },
})

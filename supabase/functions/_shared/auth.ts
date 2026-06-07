// Helper para verificar que el caller de la Edge Function es superadmin.
// Las funciones admin no se ejecutan si el JWT del caller no corresponde a un
// usuario con rol='superadmin' en la tabla `usuarios`.
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'

export interface AdminContext {
  userId:    string
  email:     string
  adminClient: SupabaseClient   // cliente con SERVICE_ROLE — bypassa RLS
}

/**
 * Verifica que el caller sea superadmin y devuelve un cliente admin
 * (service_role) listo para usar.
 * Lanza Response con código 401/403 si no autorizado.
 */
export async function requireSuperadmin(req: Request): Promise<AdminContext | Response> {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return new Response(
      JSON.stringify({ error: 'Missing Authorization header' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } },
    )
  }
  const jwt = authHeader.replace('Bearer ', '')

  const url     = Deno.env.get('SUPABASE_URL')!
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

  // Cliente con el JWT del caller — para decodificar el usuario
  const callerClient = createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
    auth:   { persistSession: false },
  })

  const { data: userResult, error: userError } = await callerClient.auth.getUser()
  if (userError || !userResult?.user) {
    return new Response(
      JSON.stringify({ error: 'Invalid JWT' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } },
    )
  }

  // Cliente admin con SERVICE_ROLE — para verificar rol y ejecutar operaciones
  const adminClient = createClient(url, service, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: perfil, error: perfilError } = await adminClient
    .from('usuarios')
    .select('rol')
    .eq('id', userResult.user.id)
    .maybeSingle()

  if (perfilError) {
    return new Response(
      JSON.stringify({ error: 'Cannot verify user role' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    )
  }
  if (perfil?.rol !== 'superadmin') {
    return new Response(
      JSON.stringify({ error: 'Forbidden — requires superadmin role' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } },
    )
  }

  return {
    userId:      userResult.user.id,
    email:       userResult.user.email ?? '',
    adminClient,
  }
}

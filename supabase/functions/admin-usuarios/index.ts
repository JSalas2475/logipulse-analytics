// Edge Function: admin-usuarios
// CRUD de usuarios — incluye operaciones de auth (create, update password/email,
// delete) que requieren service_role. Solo accesible para superadmin.
import { requireSuperadmin } from '../_shared/auth.ts'
import { handleCors, jsonResponse, errorResponse } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  const cors = handleCors(req)
  if (cors) return cors

  const ctx = await requireSuperadmin(req)
  if (ctx instanceof Response) return ctx
  const { adminClient } = ctx

  const url    = new URL(req.url)
  const id     = url.searchParams.get('id')
  const action = url.searchParams.get('action') // sub-acciones: password, email

  try {
    // ── LIST ──────────────────────────────────────────────────
    if (req.method === 'GET' && !id) {
      const { data, error } = await adminClient
        .from('usuarios')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) return errorResponse(error.message, 500)
      return jsonResponse(data ?? [])
    }

    // ── GET ONE (perfil + email del auth.users) ──────────────
    if (req.method === 'GET' && id) {
      const [perfilResult, authResult] = await Promise.all([
        adminClient.from('usuarios').select('*').eq('id', id).maybeSingle(),
        adminClient.auth.admin.getUserById(id),
      ])
      if (perfilResult.error) return errorResponse(perfilResult.error.message, 404)
      return jsonResponse({
        perfil:   perfilResult.data,
        authUser: authResult.data?.user ?? null,
      })
    }

    // ── CREATE (auth.user + perfil) ──────────────────────────
    if (req.method === 'POST' && !id) {
      const body = await req.json()
      const { email, password, nombre, empresa_id, empresa_nombre, modulos_asignados } = body

      const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      })
      if (authError) return errorResponse(authError.message, 400)

      const { data: perfil, error: perfilError } = await adminClient
        .from('usuarios')
        .insert({
          id:                authData.user.id,
          nombre,
          rol:               'usuario',
          empresa_id:        empresa_id || null,
          empresa_nombre:    empresa_nombre || null,
          modulos_asignados: modulos_asignados ?? [],
          activo:            true,
          theme:             'dark',
        })
        .select()
        .single()

      if (perfilError) {
        // Rollback: borrar el auth.user si falla el perfil
        await adminClient.auth.admin.deleteUser(authData.user.id)
        return errorResponse(perfilError.message, 400)
      }
      return jsonResponse(perfil, 201)
    }

    // ── UPDATE perfil (datos generales) ──────────────────────
    if (req.method === 'PUT' && id && !action) {
      const body = await req.json()
      const { data, error } = await adminClient
        .from('usuarios')
        .update(body)
        .eq('id', id)
        .select()
        .single()
      if (error) return errorResponse(error.message, 400)
      return jsonResponse(data)
    }

    // ── UPDATE password ──────────────────────────────────────
    if (req.method === 'PUT' && id && action === 'password') {
      const { password } = await req.json()
      if (!password || typeof password !== 'string' || password.length < 6) {
        return errorResponse('Password mínimo 6 caracteres', 400)
      }
      const { error } = await adminClient.auth.admin.updateUserById(id, { password })
      if (error) return errorResponse(error.message, 400)
      return jsonResponse({ ok: true })
    }

    // ── UPDATE email ─────────────────────────────────────────
    if (req.method === 'PUT' && id && action === 'email') {
      const { email } = await req.json()
      const { error } = await adminClient.auth.admin.updateUserById(id, { email })
      if (error) return errorResponse(error.message, 400)
      return jsonResponse({ ok: true })
    }

    // ── DELETE (cascade elimina el perfil por la FK) ────────
    if (req.method === 'DELETE' && id) {
      const { error } = await adminClient.auth.admin.deleteUser(id)
      if (error) return errorResponse(error.message, 400)
      return jsonResponse({ ok: true })
    }

    return errorResponse('Method or action not supported', 405)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected error'
    return errorResponse(message, 500)
  }
})

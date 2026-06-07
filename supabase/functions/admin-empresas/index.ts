// Edge Function: admin-empresas
// CRUD de empresas — solo accesible para usuarios con rol='superadmin'.
// La SERVICE_ROLE_KEY vive exclusivamente aquí (variable de entorno de la
// Edge Function en Supabase), nunca en el bundle del navegador.
import { requireSuperadmin } from '../_shared/auth.ts'
import { corsHeaders, handleCors, jsonResponse, errorResponse } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  const cors = handleCors(req)
  if (cors) return cors

  const ctx = await requireSuperadmin(req)
  if (ctx instanceof Response) return ctx
  const { adminClient } = ctx

  const url = new URL(req.url)
  const id  = url.searchParams.get('id')

  try {
    // ── LIST ──────────────────────────────────────────────────
    if (req.method === 'GET' && !id) {
      const { data, error } = await adminClient
        .from('empresas')
        .select('*')
        .order('nombre')
      if (error) return errorResponse(error.message, 500)
      return jsonResponse(data ?? [])
    }

    // ── GET ONE ───────────────────────────────────────────────
    if (req.method === 'GET' && id) {
      const { data, error } = await adminClient
        .from('empresas')
        .select('*')
        .eq('id', id)
        .single()
      if (error) return errorResponse(error.message, 404)
      return jsonResponse(data)
    }

    // ── CREATE ────────────────────────────────────────────────
    if (req.method === 'POST') {
      const body = await req.json()
      const { data, error } = await adminClient
        .from('empresas')
        .insert(body)
        .select()
        .single()
      if (error) return errorResponse(error.message, 400)
      return jsonResponse(data, 201)
    }

    // ── UPDATE ────────────────────────────────────────────────
    if (req.method === 'PUT' && id) {
      const body = await req.json()
      const { data, error } = await adminClient
        .from('empresas')
        .update(body)
        .eq('id', id)
        .select()
        .single()
      if (error) return errorResponse(error.message, 400)
      return jsonResponse(data)
    }

    // ── DELETE ────────────────────────────────────────────────
    if (req.method === 'DELETE' && id) {
      const { error } = await adminClient
        .from('empresas')
        .delete()
        .eq('id', id)
      if (error) return errorResponse(error.message, 400)
      return jsonResponse({ ok: true })
    }

    return errorResponse('Method not allowed or missing id', 405)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected error'
    return errorResponse(message, 500)
  }
})

/**
 * Cliente para llamar a las Edge Functions admin (admin-empresas, admin-usuarios).
 * Reemplaza el uso directo de `supabaseAdmin` desde el navegador — ahora todas
 * las operaciones privilegiadas pasan por el backend, que verifica el JWT del
 * caller antes de ejecutar con SERVICE_ROLE.
 */
import { supabase } from './supabase'

const FUNCTIONS_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`

async function getAuthHeader() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) {
    throw new Error('No hay sesión activa')
  }
  return `Bearer ${session.access_token}`
}

async function request(path, { method = 'GET', body, params } = {}) {
  const url = new URL(`${FUNCTIONS_BASE}/${path}`)
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v != null) url.searchParams.set(k, String(v))
    }
  }

  const headers = {
    'Authorization': await getAuthHeader(),
    'apikey':        import.meta.env.VITE_SUPABASE_ANON_KEY,
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({}))
    const error = new Error(errPayload.error ?? `HTTP ${res.status}`)
    error.status = res.status
    throw error
  }
  if (res.status === 204) return null
  return res.json()
}

/* ── Empresas ──────────────────────────────────────────────── */
export const adminEmpresas = {
  list:   ()          => request('admin-empresas'),
  get:    (id)        => request('admin-empresas', { params: { id } }),
  create: (data)      => request('admin-empresas', { method: 'POST', body: data }),
  update: (id, data)  => request('admin-empresas', { method: 'PUT',  body: data, params: { id } }),
  delete: (id)        => request('admin-empresas', { method: 'DELETE', params: { id } }),
}

/* ── Usuarios ──────────────────────────────────────────────── */
export const adminUsuarios = {
  list:           ()                    => request('admin-usuarios'),
  get:            (id)                  => request('admin-usuarios', { params: { id } }),
  create:         (data)                => request('admin-usuarios', { method: 'POST', body: data }),
  update:         (id, data)            => request('admin-usuarios', { method: 'PUT',  body: data, params: { id } }),
  updatePassword: (id, password)        => request('admin-usuarios', { method: 'PUT',  body: { password }, params: { id, action: 'password' } }),
  updateEmail:    (id, email)           => request('admin-usuarios', { method: 'PUT',  body: { email },    params: { id, action: 'email'    } }),
  delete:         (id)                  => request('admin-usuarios', { method: 'DELETE', params: { id } }),
}

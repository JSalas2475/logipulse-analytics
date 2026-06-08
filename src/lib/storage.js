/**
 * Capa de acceso a datos para operaciones admin.
 * Todas las operaciones privilegiadas pasan por las Edge Functions
 * `admin-empresas` y `admin-usuarios`, que validan el rol del caller
 * (debe ser superadmin) antes de ejecutar con service_role.
 *
 * `uploadLogoEmpresa` usa `supabase` (cliente público) — las políticas
 * de Storage permiten upload solo a superadmin.
 */
import { supabase } from './supabase'
import { adminEmpresas, adminUsuarios } from './adminApi'

/* ══════════════════════════════════════════
   EMPRESAS
══════════════════════════════════════════ */

export async function getEmpresas() {
  try {
    return await adminEmpresas.list()
  } catch (edgeErr) {
    // Edge Functions no desplegadas → fallback RLS (superadmin en tabla usuarios)
    console.warn('[storage] admin-empresas no disponible, usando query directa:', edgeErr.message)
    const { data, error } = await supabase.from('empresas').select('*').order('nombre')
    if (error) throw error
    return data ?? []
  }
}

export async function getEmpresaById(id) {
  if (!id) return null
  try {
    return await adminEmpresas.get(id)
  } catch {
    return null
  }
}

export async function saveEmpresa(empresa) {
  try {
    const data = await adminEmpresas.create(empresa)
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function updateEmpresa(id, cambios) {
  try {
    await adminEmpresas.update(id, cambios)
    return { error: null }
  } catch (error) {
    return { error }
  }
}

/**
 * Sube un logo a Supabase Storage (bucket: logos-empresas) y retorna la URL pública.
 * variant: 'dark' | 'light'
 * TODO: mover a Edge Function dedicada (storage-empresas).
 */
export async function uploadLogoEmpresa(empresaId, variant, file) {
  const ext  = file.name.split('.').pop()
  const path = `${empresaId}/${variant}.${ext}`

  const { error } = await supabase.storage
    .from('logos-empresas')
    .upload(path, file, { upsert: true, contentType: file.type })

  if (error) return { url: null, error }

  const { data } = supabase.storage.from('logos-empresas').getPublicUrl(path)
  return { url: data.publicUrl, error: null }
}

export async function toggleEmpresaEstado(id) {
  const empresa = await getEmpresaById(id)
  if (!empresa) return null
  const nuevoEstado = empresa.estado === 'activa' ? 'inactiva' : 'activa'
  await adminEmpresas.update(id, { estado: nuevoEstado })
  return { ...empresa, estado: nuevoEstado }
}

/* ══════════════════════════════════════════
   PERFILES (usuarios)
══════════════════════════════════════════ */

export async function getPerfiles() {
  try {
    return await adminUsuarios.list()
  } catch {
    return []
  }
}

export async function getPerfilById(id) {
  if (!id) return null
  try {
    const result = await adminUsuarios.get(id)
    return result?.perfil ?? null
  } catch {
    return null
  }
}

export async function updatePerfil(id, cambios) {
  try {
    await adminUsuarios.update(id, cambios)
    return { error: null }
  } catch (error) {
    return { error }
  }
}

export async function getPerfilesByEmpresa(empresaId) {
  try {
    const all = await adminUsuarios.list()
    return all.filter(u => u.empresa_id === empresaId)
  } catch {
    return []
  }
}

export async function toggleUsuarioEstado(id) {
  const perfil = await getPerfilById(id)
  if (!perfil) return null
  const nuevoEstado = !perfil.activo
  await adminUsuarios.update(id, { activo: nuevoEstado })
  return { ...perfil, activo: nuevoEstado }
}

export async function eliminarUsuario(id) {
  try {
    await adminUsuarios.delete(id)
    return { error: null }
  } catch (error) {
    return { error }
  }
}

export async function createUsuario({ email, password, nombre, empresa_id, empresa_nombre, modulos_asignados }) {
  try {
    const data = await adminUsuarios.create({
      email,
      password,
      nombre,
      empresa_id,
      empresa_nombre,
      modulos_asignados,
    })
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function updateUsuarioPassword(id, password) {
  try {
    await adminUsuarios.updatePassword(id, password)
    return { error: null }
  } catch (error) {
    return { error }
  }
}

export async function getAuthUserById(id) {
  if (!id) return { data: null, error: null }
  try {
    const result = await adminUsuarios.get(id)
    return { data: result?.authUser ?? null, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function updateUsuarioEmail(id, email) {
  try {
    await adminUsuarios.updateEmail(id, email)
    return { error: null }
  } catch (error) {
    return { error }
  }
}

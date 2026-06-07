/**
 * Helpers para el módulo Team.
 * Lista de miembros de la empresa actual + helpers de tareas del kanban.
 */
import { supabase } from './supabase'

/**
 * Lista todos los usuarios de la misma empresa que el usuario logueado.
 * RLS aplica: el cliente solo ve usuarios de SU empresa_id.
 */
export async function getMiembrosEquipo() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // Obtener empresa del usuario actual
  const { data: profile } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile?.empresa_id) return []

  // Listar todos los activos de esa empresa
  const { data, error } = await supabase
    .from('usuarios')
    .select('id, nombre, empresa_id, activo, rol')
    .eq('empresa_id', profile.empresa_id)
    .eq('activo', true)
    .order('nombre')

  if (error) {
    console.error('[teamStorage] getMiembrosEquipo:', error)
    return []
  }
  return data ?? []
}

/**
 * Devuelve las iniciales (hasta 2) de un nombre.
 * "Maria Lopez" → "ML"
 */
export function getInitials(name = '') {
  if (!name || typeof name !== 'string') return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

/**
 * Genera un color pastel determinístico a partir de un id (para avatars).
 */
const AVATAR_TONES = [
  { bg: 'var(--color-pastel-lavender)', fg: 'var(--color-tone-lavender)' },
  { bg: 'var(--color-pastel-mint)',     fg: 'var(--color-tone-mint)' },
  { bg: 'var(--color-pastel-yellow)',   fg: 'var(--color-tone-yellow)' },
  { bg: 'var(--color-pastel-pink)',     fg: 'var(--color-tone-pink)' },
  { bg: 'var(--color-pastel-peach)',    fg: 'var(--color-tone-peach)' },
  { bg: 'var(--color-pastel-blue)',     fg: 'var(--color-tone-blue)' },
]

export function getAvatarColor(id = '') {
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffffffff
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length]
}

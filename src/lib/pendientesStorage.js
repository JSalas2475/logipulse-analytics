/**
 * Capa de acceso a datos para la tabla `pendientes`.
 * RLS se encarga de mostrar solo lo que el usuario puede ver.
 *
 * Tipos de pendientes:
 *   - Personal: empresa_id IS NULL → solo el dueño lo ve
 *   - Team:     empresa_id IS NOT NULL → todos los de la misma empresa
 */
import { supabase } from './supabase'

export const PRIORIDADES = [
  { value: 'urgent', label: 'Urgente', tone: 'pink',     order: 0 },
  { value: 'high',   label: 'Alta',    tone: 'peach',    order: 1 },
  { value: 'medium', label: 'Media',   tone: 'yellow',   order: 2 },
  { value: 'low',    label: 'Baja',    tone: 'mint',     order: 3 },
]

/**
 * Estados del kanban. El orden importa: así se renderizan las columnas.
 * `tone` define el color del dot/pill en TaskCard.
 */
export const ESTADOS = [
  { value: 'pendiente',  label: 'Pendiente',  tone: 'lavender' },
  { value: 'en_curso',   label: 'En curso',   tone: 'blue' },
  { value: 'revision',   label: 'Revisión',   tone: 'yellow' },
  { value: 'completado', label: 'Completado', tone: 'mint' },
  { value: 'bloqueado',  label: 'Bloqueado',  tone: 'pink' },
]

// Para el bar chart de pendientes activos (excluye completado)
export const ESTADOS_ACTIVOS = ESTADOS
  .filter(e => e.value !== 'completado')
  .map(e => e.value)

/** Lista todos los pendientes visibles para el usuario (personal + team) */
export async function getPendientes({ scope = 'all' } = {}) {
  let query = supabase
    .from('pendientes')
    .select('*')
    .order('created_at', { ascending: false })

  if (scope === 'personal') query = query.is('empresa_id', null)
  if (scope === 'team')     query = query.not('empresa_id', 'is', null)

  const { data, error } = await query
  if (error) {
    console.error('[pendientesStorage] getPendientes:', error)
    return []
  }
  return data ?? []
}

/**
 * Combo personal: pendientes con scope=personal MÁS tareas de team
 * asignadas a este user (vía array `asignados`).
 *
 * Pensado para el Personal Kanban — el user ve TODO lo que le toca:
 *   - Sus propios pendientes
 *   - Las tareas del equipo donde está asignado
 *   - Las tareas sincronizadas desde Canvas (external_source='canvas')
 */
export async function getPendientesPersonalCombo(userId) {
  if (!userId) return []

  // Doble query para evitar el doble-RLS-overhead de un .or() complejo
  const [personal, teamMine] = await Promise.all([
    supabase
      .from('pendientes')
      .select('*')
      .is('empresa_id', null)
      .order('created_at', { ascending: false }),
    supabase
      .from('pendientes')
      .select('*')
      .not('empresa_id', 'is', null)
      .contains('asignados', [userId])
      .order('created_at', { ascending: false }),
  ])

  if (personal.error)  console.error('[combo] personal:',  personal.error)
  if (teamMine.error)  console.error('[combo] teamMine:',  teamMine.error)

  // Merge sin duplicados (por id)
  const seen = new Set()
  const all = [...(personal.data ?? []), ...(teamMine.data ?? [])]
  return all.filter(t => {
    if (seen.has(t.id)) return false
    seen.add(t.id)
    return true
  })
}

/** Crea un nuevo pendiente */
export async function createPendiente({
  titulo,
  descripcion = null,
  prioridad   = 'medium',
  fecha       = null,
  estado      = 'pendiente',
  asignados   = [],          // array de user_ids (responsables)
  subtareas   = [],          // checklist: [{id, titulo, completado, orden}]
  proyecto    = null,        // 'tec' | 'liquid_solutions' | 'liverpool' (override manual)
  links       = [],          // array de links manuales (Drive, Notion, Figma, etc.)
  isTeam      = false,
}) {
  // Obtener user actual
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { data: null, error: { message: 'No hay sesión activa' } }

  // Si es team, obtener empresa del perfil
  let empresa_id = null
  if (isTeam) {
    const { data: profile } = await supabase
      .from('usuarios')
      .select('empresa_id')
      .eq('id', user.id)
      .maybeSingle()
    empresa_id = profile?.empresa_id ?? null
  }

  // Default: si es personal sin asignados, asignarse a sí mismo
  const asignadosFinal = asignados.length > 0
    ? asignados
    : (isTeam ? [] : [user.id])

  const { data, error } = await supabase
    .from('pendientes')
    .insert({
      user_id:    user.id,
      empresa_id,
      titulo,
      descripcion,
      prioridad,
      fecha,
      estado,
      asignados:  asignadosFinal,
      asignado_a: asignadosFinal[0] ?? null,  // back-compat
      subtareas,                              // checklist
      proyecto,                               // override manual de project filter
      links,                                  // links manuales del user (array)
    })
    .select()
    .single()

  if (error) console.error('[pendientesStorage] createPendiente:', error)
  return { data, error }
}

/** Actualiza un pendiente */
export async function updatePendiente(id, cambios) {
  // Si se cambian los asignados, sincronizar asignado_a (back-compat)
  if (Array.isArray(cambios.asignados)) {
    cambios.asignado_a = cambios.asignados[0] ?? null
  }

  const { data, error } = await supabase
    .from('pendientes')
    .update(cambios)
    .eq('id', id)
    .select()
    .single()

  if (error) console.error('[pendientesStorage] updatePendiente:', error)
  return { data, error }
}

/**
 * Reorganiza una columna del Kanban — bulk update de posiciones.
 *
 * @param {Array<{ id: string, posicion: number | null, estado?: string }>} updates
 *   Lista de cambios a aplicar. Cada item puede incluir un nuevo `estado`
 *   también (cuando se reordena cross-column).
 *
 * Optimización: en lugar de hacer N updates serializados, los lanzamos en
 * paralelo con Promise.all. Para columnas de <50 tareas es prácticamente
 * instantáneo. Para más, podríamos pasar a un RPC pero no es necesario.
 */
export async function reordenarColumna(updates) {
  if (!Array.isArray(updates) || updates.length === 0) return { error: null }

  const results = await Promise.all(
    updates.map(({ id, posicion, estado }) => {
      const cambios = { posicion }
      if (estado !== undefined) cambios.estado = estado
      return supabase
        .from('pendientes')
        .update(cambios)
        .eq('id', id)
    }),
  )

  const firstErr = results.find(r => r.error)?.error
  if (firstErr) console.error('[pendientesStorage] reordenarColumna:', firstErr)
  return { error: firstErr ?? null }
}

/** Elimina un pendiente */
export async function deletePendiente(id) {
  const { error } = await supabase
    .from('pendientes')
    .delete()
    .eq('id', id)

  if (error) console.error('[pendientesStorage] deletePendiente:', error)
  return { error }
}

/** Marca un pendiente como completado */
export async function completarPendiente(id) {
  return updatePendiente(id, { estado: 'completado' })
}

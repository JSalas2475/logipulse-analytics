/**
 * Constantes y utilidades compartidas del Paso 3 — Calendario de contenido.
 */
import { Camera, CirclePlay, Briefcase, Globe } from 'lucide-react'
import { claude } from '../../../../lib/claude'

/** Mantiene la firma original groq(messages, max_tokens) */
export function groq(messages, max_tokens = 400) {
  return claude(messages, { max_tokens })
}

export const PLATAFORMAS = ['instagram', 'youtube', 'linkedin', 'facebook']

export const PLAT_META = {
  instagram: { label: 'IG', Icon: Camera },
  youtube:   { label: 'YT', Icon: CirclePlay },
  linkedin:  { label: 'LI', Icon: Briefcase },
  facebook:  { label: 'FB', Icon: Globe },
}

/**
 * Dado el lunes de inicio de semana, devuelve los 7 días Vie–Jue.
 */
export function buildWeekDays(semanaInicio) {
  const lunes = new Date(semanaInicio)
  return [4, 5, 6, 7, 8, 9, 10].map(offset => {
    const d = new Date(lunes)
    d.setDate(lunes.getDate() + offset)
    d.setHours(0, 0, 0, 0)
    return d
  })
}

/** YYYY-MM-DD usando fecha local (no UTC) */
export function toDateKey(date) {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Agrupa piezas por día local. Devuelve Map<string, Pieza[]>.
 */
export function groupPiezasByDay(piezas) {
  const map = new Map()
  for (const p of piezas) {
    if (!p.fecha_publicacion) continue
    const key = toDateKey(p.fecha_publicacion)
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(p)
  }
  return map
}

export function fmtHora(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
}

export function fmtFechaCorta(date) {
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}

export const DIA_NOMBRES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

import { useState, useEffect } from 'react'
import { getTiposContenido, saveTiposContenido, saveTipoContenido } from '../../../../lib/marketingStorage'

const DEMO_CONTENT_TYPES = [
  { nombre: 'Longform',  color: '#F59E0B' },
  { nombre: 'Edu',       color: '#3B82F6' },
  { nombre: 'Hist',      color: '#8B5CF6' },
  { nombre: 'Live',      color: '#22C55E' },
  { nombre: 'Series',    color: '#F97316' },
  { nombre: 'Fail',      color: '#EF4444' },
  { nombre: 'Tierlist',  color: '#EAB308' },
  { nombre: 'News',      color: '#6B7280' },
  { nombre: 'Carrusel',  color: '#EC4899' },
  { nombre: 'PostSPLF',  color: '#06B6D4' },
]

/* Longform siempre primero, resto en el orden que vienen de la BD */
function sortTipos(tipos) {
  return [...tipos].sort((a, b) => {
    if (a.nombre === 'Longform') return -1
    if (b.nombre === 'Longform') return 1
    return 0
  })
}

/**
 * Hook que carga los tipos de contenido de la empresa.
 * Si la empresa demo no tiene tipos, los siembra.
 *
 * Returns { tipos, tiposMap, addTipo, loading }
 * tiposMap: { [nombre]: { color } }
 */
export function useTiposContenido(empresa_id, empresa_nombre) {
  const [tipos, setTipos]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!empresa_id) { setLoading(false); return }

    getTiposContenido(empresa_id).then(async (data) => {
      if (data.length === 0 && empresa_nombre === 'LogiPulse Demo') {
        const seed = DEMO_CONTENT_TYPES.map(t => ({ ...t, empresa_id }))
        const { data: seeded } = await saveTiposContenido(seed)
        setTipos(sortTipos(seeded ?? []))
      } else {
        setTipos(sortTipos(data))
      }
      setLoading(false)
    })
  }, [empresa_id, empresa_nombre])

  const addTipo = async (nombre, color) => {
    const { data } = await saveTipoContenido({ empresa_id, nombre, color })
    if (data) setTipos(prev => sortTipos([...prev, data]))
    return data
  }

  /* Map rápido nombre → { color } para usar en chips/drawers */
  const tiposMap = Object.fromEntries(tipos.map(t => [t.nombre, { color: t.color, label: t.nombre }]))

  return { tipos, tiposMap, addTipo, loading }
}

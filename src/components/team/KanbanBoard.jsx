import { useCallback, useState } from 'react'
import KanbanColumn from './KanbanColumn'
import { ESTADOS } from '../../lib/pendientesStorage'

/**
 * Sort de tareas dentro de una columna:
 *   1. Cards con `posicion` manual van arriba, en orden ASC (0 = top).
 *   2. Cards sin `posicion` (auto-sort) van abajo, ordenadas por prioridad+fecha.
 *
 * Así el usuario puede arrastrar cards a un orden manual y se quedan ahí,
 * mientras que las cards nuevas (que llegan sin posicion) aparecen abajo
 * priorizadas por urgencia.
 */
const PRIO_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 }

function sortTareasColumna(tareas) {
  return [...tareas].sort((a, b) => {
    // 1. Manuales primero
    const aManual = a.posicion != null
    const bManual = b.posicion != null
    if (aManual && !bManual) return -1
    if (!aManual && bManual) return 1
    if (aManual && bManual) return a.posicion - b.posicion

    // 2. Auto-sort: prioridad luego fecha
    const dA = PRIO_ORDER[a.prioridad] ?? 99
    const dB = PRIO_ORDER[b.prioridad] ?? 99
    if (dA !== dB) return dA - dB
    if (a.fecha && b.fecha) return new Date(a.fecha) - new Date(b.fecha)
    return 0
  })
}

/**
 * KanbanBoard — orquesta las columnas del kanban.
 *
 * Props:
 *   tareas          — array de pendientes
 *   miembros        — usuarios de la empresa
 *   onMoveCard      — (tareaId, nuevoEstado) — drop en columna vacía / cross-column sin target
 *   onReorder       — (draggedId, targetEstado, targetCardId | null, position)
 *                     position: 'above' | 'below'
 *   onAddNew, onCardClick, onCardDelete, onToggleSubtarea, onClearCompleted
 */
export default function KanbanBoard({
  tareas = [],
  miembros = [],
  onMoveCard,
  onReorder,
  onAddNew,
  onCardClick,
  onCardDelete,
  onToggleSubtarea,
  onClearCompleted,
}) {
  // ID de la card siendo arrastrada — se pasa down para que TaskCard sepa
  // si es la misma que se arrastra (y no se ofrezca como drop target de sí misma).
  const [draggedCardId, setDraggedCardId] = useState(null)

  const handleDragStart = useCallback((tarea) => {
    setDraggedCardId(tarea.id)
  }, [])

  const handleDragEnd = useCallback(() => {
    setDraggedCardId(null)
  }, [])

  const handleDrop = useCallback((tareaId, nuevoEstado) => {
    const tarea = tareas.find(t => t.id === tareaId)
    if (tarea && tarea.estado !== nuevoEstado) {
      onMoveCard?.(tareaId, nuevoEstado)
    }
  }, [tareas, onMoveCard])

  const handleReorder = useCallback((draggedId, targetEstado, targetCardId, position) => {
    onReorder?.(draggedId, targetEstado, targetCardId, position)
  }, [onReorder])

  // Agrupar tareas por estado y aplicar sort manual + auto
  const byEstado = ESTADOS.reduce((acc, e) => {
    acc[e.value] = sortTareasColumna(tareas.filter(t => t.estado === e.value))
    return acc
  }, {})

  return (
    <div className="overflow-x-auto pt-2 pb-4 -mx-2 px-2">
      <div className="flex gap-4 w-max mx-auto">
        {ESTADOS.map(estado => (
          <KanbanColumn
            key={estado.value}
            estado={estado}
            tareas={byEstado[estado.value]}
            miembros={miembros}
            draggedCardId={draggedCardId}
            onDrop={handleDrop}
            onReorder={handleReorder}
            onAddNew={onAddNew}
            onCardClick={onCardClick}
            onCardDelete={onCardDelete}
            onCardDragStart={handleDragStart}
            onCardDragEnd={handleDragEnd}
            onToggleSubtarea={onToggleSubtarea}
            onClearCompleted={
              estado.value === 'completado' ? onClearCompleted : undefined
            }
          />
        ))}
      </div>
    </div>
  )
}

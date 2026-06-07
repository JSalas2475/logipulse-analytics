import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { AnimatePresence } from 'framer-motion'
import TaskCard from './TaskCard'

const TONE_LINE = {
  lavender: '#7C72E0',
  blue:     '#4A86E8',
  yellow:   '#E0A800',
  mint:     '#4FB07E',
  pink:     '#E15B7C',
  peach:    '#D87038',
}

/**
 * KanbanColumn — columna del board con drop zone y header.
 *
 * Props:
 *   estado            — { value, label, tone }
 *   tareas            — array de pendientes en este estado
 *   miembros          — array de usuarios para resolver asignados
 *   onDrop            — handler cuando se suelta una tarea
 *   onAddNew          — handler cuando se clickea el "+" del header
 *   onCardClick / onCardDelete / onDragStart / onDragEnd / onToggleSubtarea
 */
export default function KanbanColumn({
  estado,
  tareas,
  miembros,
  draggedCardId,        // id de la card siendo arrastrada (para que cards no se ofrezcan como target de sí mismas)
  onDrop,
  onReorder,            // (draggedId, targetEstado, targetCardId, position)
  onAddNew,
  onCardClick,
  onCardDelete,
  onCardDragStart,
  onCardDragEnd,
  onToggleSubtarea,
  onClearCompleted,     // solo se llama si estado.value === 'completado' y hay tareas
}) {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (!isDragOver) setIsDragOver(true)
  }
  const handleDragLeave = (e) => {
    // Solo desactiva si el mouse salió de la columna (no de una sub-card)
    if (e.currentTarget.contains(e.relatedTarget)) return
    setIsDragOver(false)
  }
  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    const tareaId = e.dataTransfer.getData('text/plain')
    if (tareaId) onDrop?.(tareaId, estado.value)
  }

  const resolverAsignados = (asignados = []) =>
    asignados
      .map(id => miembros.find(m => m.id === id))
      .filter(Boolean)

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        flex flex-col min-w-[280px] w-[300px] shrink-0
        rounded-2xl p-3 transition-colors
        ${isDragOver
          ? 'bg-accent-light/60 ring-2 ring-accent/40'
          : 'bg-bg-tertiary/40'
        }
      `}
    >
      {/* Header minimalist: dot del color del estado + título + count + botón "+" outlined */}
      <div className="flex items-center justify-between gap-2 px-1 pb-3 mb-3 border-b border-border">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: TONE_LINE[estado.tone] ?? '#9F9FB8' }}
            aria-hidden="true"
          />
          <h3 className="text-text-primary font-bold text-sm truncate">
            {estado.label}
            <span className="text-text-muted font-semibold tabular-nums ml-1.5">
              ({tareas.length})
            </span>
          </h3>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Botón "Vaciar" — solo aparece en la columna Completado y si hay tareas */}
          {estado.value === 'completado' && tareas.length > 0 && onClearCompleted && (
            <button
              type="button"
              onClick={() => {
                if (confirm(`¿Vaciar ${tareas.length} tarea${tareas.length === 1 ? '' : 's'} completada${tareas.length === 1 ? '' : 's'}?`)) {
                  onClearCompleted()
                }
              }}
              className="h-7 px-2.5 rounded-full border border-border flex items-center gap-1 text-text-muted hover:text-error hover:border-error/40 hover:bg-error-bg transition-all text-[10px] font-semibold uppercase tracking-wider"
              aria-label="Vaciar columna Completado"
              title="Eliminar todas las tareas completadas"
            >
              <Trash2 size={11} strokeWidth={2.5} />
              Vaciar
            </button>
          )}
          <button
            type="button"
            onClick={() => onAddNew?.(estado.value)}
            className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-text-muted hover:text-text-primary hover:border-border-strong hover:bg-bg-tertiary transition-all"
            aria-label="Agregar tarea"
          >
            <Plus size={13} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Stack de cards */}
      <div className="flex flex-col gap-2.5 min-h-[80px]">
        <AnimatePresence mode="popLayout">
          {tareas.map(t => (
            <TaskCard
              key={t.id}
              tarea={t}
              asignados={resolverAsignados(t.asignados)}
              draggedCardId={draggedCardId}
              onClick={() => onCardClick?.(t)}
              onDelete={onCardDelete}
              onDragStart={onCardDragStart}
              onDragEnd={onCardDragEnd}
              onToggleSubtarea={onToggleSubtarea}
              onReorder={onReorder}
            />
          ))}
        </AnimatePresence>

        {tareas.length === 0 && (
          <div className="text-center py-8 text-text-muted text-xs">
            Sin tareas
          </div>
        )}
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import {
  getPendientes, createPendiente, updatePendiente, deletePendiente,
  reordenarColumna,
} from '../../lib/pendientesStorage'
import { getMiembrosEquipo } from '../../lib/teamStorage'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import KanbanBoard from '../../components/team/KanbanBoard'
import NewTaskModal from '../../components/team/NewTaskModal'
import MemberFilter from '../../components/team/MemberFilter'

/**
 * Team — Kanban compartido por toda la empresa.
 * Las tareas viven en `pendientes` con empresa_id NOT NULL.
 */
export default function TeamIndex() {
  const { session } = useAuth()
  const toast       = useToast()

  const [tareas, setTareas]           = useState([])
  const [miembros, setMiembros]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [modalOpen, setModalOpen]     = useState(false)
  const [tareaEdit, setTareaEdit]     = useState(null)
  const [defaultEstado, setDefaultEstado] = useState('pendiente')

  // Filtro por miembros — array de user_ids. Si vacío, no se filtra.
  const [activeFilters, setActiveFilters] = useState([])

  async function cargarTareas() {
    const data = await getPendientes({ scope: 'team' })
    setTareas(data)
    setLoading(false)
  }

  async function cargarMiembros() {
    const data = await getMiembrosEquipo()
    setMiembros(data)
  }

  useEffect(() => {
    cargarTareas()
    cargarMiembros()

    // Realtime para sincronía
    const channel = supabase
      .channel('team-kanban')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'pendientes' },
        () => cargarTareas(),
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const handleMoveCard = async (tareaId, nuevoEstado) => {
    // Drop en el body de una columna (no sobre una card específica) → cross-column
    // simple. Limpiamos posicion para que la card auto-sortee en la nueva columna.
    setTareas(prev =>
      prev.map(t => t.id === tareaId ? { ...t, estado: nuevoEstado, posicion: null } : t),
    )
    const { error } = await updatePendiente(tareaId, { estado: nuevoEstado, posicion: null })
    if (error) {
      toast.error('No se pudo mover la tarea')
      cargarTareas()  // revertir desde server
    }
  }

  /**
   * Reorder dentro de columna (o cross-column con target específico).
   * Misma lógica que PersonalIndex: bulk-update de posiciones 0..N-1 en la
   * columna destino, respetando el orden visual + la inserción.
   */
  const handleReorder = async (draggedId, targetEstado, targetCardId, position) => {
    if (!draggedId || !targetCardId) return

    const PRIO = { urgent: 0, high: 1, medium: 2, low: 3 }
    const enColumna = tareas
      .filter(t => t.estado === targetEstado)
      .sort((a, b) => {
        const am = a.posicion != null, bm = b.posicion != null
        if (am && !bm) return -1
        if (!am && bm) return 1
        if (am && bm)  return a.posicion - b.posicion
        const pa = PRIO[a.prioridad] ?? 99
        const pb = PRIO[b.prioridad] ?? 99
        if (pa !== pb) return pa - pb
        if (a.fecha && b.fecha) return new Date(a.fecha) - new Date(b.fecha)
        return 0
      })

    const sinArrastrada  = enColumna.filter(t => t.id !== draggedId)
    const targetIdxNuevo = sinArrastrada.findIndex(t => t.id === targetCardId)
    if (targetIdxNuevo === -1) return

    const insertAt = position === 'above' ? targetIdxNuevo : targetIdxNuevo + 1

    const dragged = tareas.find(t => t.id === draggedId)
    if (!dragged) return
    const draggedConEstado = { ...dragged, estado: targetEstado }

    const ordenado = [
      ...sinArrastrada.slice(0, insertAt),
      draggedConEstado,
      ...sinArrastrada.slice(insertAt),
    ]

    const updates = ordenado.map((t, i) => ({
      id:       t.id,
      posicion: i,
      ...(t.id === draggedId && dragged.estado !== targetEstado ? { estado: targetEstado } : {}),
    }))

    const updatesById = new Map(updates.map(u => [u.id, u]))
    setTareas(prev => prev.map(t => {
      const u = updatesById.get(t.id)
      if (!u) return t
      return { ...t, posicion: u.posicion, ...(u.estado ? { estado: u.estado } : {}) }
    }))

    const { error } = await reordenarColumna(updates)
    if (error) {
      toast.error('No se pudo reordenar')
      cargarTareas()
    }
  }

  const handleOpenNew = (estadoInicial = 'pendiente') => {
    setTareaEdit(null)
    setDefaultEstado(estadoInicial)
    setModalOpen(true)
  }

  const handleOpenEdit = (tarea) => {
    setTareaEdit(tarea)
    setModalOpen(true)
  }

  const handleSubmit = async (datos) => {
    if (tareaEdit) {
      // Optimistic update — aplicar cambios localmente antes de confirmar en DB
      const editId = tareaEdit.id
      setTareas(prev =>
        prev.map(t => t.id === editId ? { ...t, ...datos } : t),
      )
      const { data, error } = await updatePendiente(editId, datos)
      if (error) {
        toast.error('No se pudo actualizar')
        cargarTareas() // revertir desde server
      } else {
        toast.success('Tarea actualizada')
        // Reemplazar con la versión exacta del server (incluye campos auto-generados)
        if (data) setTareas(prev => prev.map(t => t.id === editId ? data : t))
      }
    } else {
      const { data, error } = await createPendiente({ ...datos, isTeam: true })
      if (error) {
        toast.error('No se pudo crear la tarea')
      } else {
        toast.success('Tarea creada')
        // Insertar la nueva tarea directamente al state (no esperamos realtime)
        if (data) setTareas(prev => [data, ...prev])
      }
    }
    setModalOpen(false)
    setTareaEdit(null)
  }

  const handleDelete = async (tarea) => {
    // Optimistic — remover localmente antes de confirmar en DB
    const removedId = tarea.id
    setTareas(prev => prev.filter(t => t.id !== removedId))
    const { error } = await deletePendiente(removedId)
    if (error) {
      toast.error('No se pudo eliminar')
      cargarTareas() // revertir
    } else {
      toast.success('Tarea eliminada')
    }
  }

  const handleToggleSubtarea = async (tarea, subId) => {
    const nuevas = (tarea.subtareas ?? []).map(s =>
      s.id === subId ? { ...s, completado: !s.completado } : s,
    )
    // Optimistic
    setTareas(prev =>
      prev.map(t => t.id === tarea.id ? { ...t, subtareas: nuevas } : t),
    )
    const { error } = await updatePendiente(tarea.id, { subtareas: nuevas })
    if (error) { toast.error('No se pudo actualizar el paso'); cargarTareas() }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between flex-wrap gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">Team</h1>
          <p className="text-text-muted text-sm mt-1">
            Tablero compartido con {miembros.length} {miembros.length === 1 ? 'miembro' : 'miembros'} de {session?.empresa_nombre}
          </p>
        </div>

        <button
          onClick={() => handleOpenNew('pendiente')}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} strokeWidth={2.5} />
          Nueva tarea
        </button>
      </motion.div>

      {/* Filtro por miembros — estilo Jira (avatares + dropdown overflow) */}
      {!loading && miembros.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <MemberFilter
            miembros={miembros}
            activeFilters={activeFilters}
            onToggle={(id) =>
              setActiveFilters(prev =>
                prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
              )
            }
            onClear={() => setActiveFilters([])}
          />
        </motion.div>
      )}

      {/* Kanban Board */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        {loading ? (
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4 w-max mx-auto">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="min-w-[280px] w-[300px] h-[400px] rounded-2xl bg-bg-tertiary/40 animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <KanbanBoard
            // Si hay filtros activos, mostrar solo tareas asignadas a alguno
            // de los miembros seleccionados. Vacío = todas.
            tareas={
              activeFilters.length === 0
                ? tareas
                : tareas.filter(t =>
                    (t.asignados ?? (t.asignado_a ? [t.asignado_a] : []))
                      .some(id => activeFilters.includes(id))
                  )
            }
            miembros={miembros}
            onMoveCard={handleMoveCard}
            onReorder={handleReorder}
            onAddNew={handleOpenNew}
            onCardClick={handleOpenEdit}
            onCardDelete={handleDelete}
            onToggleSubtarea={handleToggleSubtarea}
          />
        )}
      </motion.div>

      {/* Modal Crear/Editar */}
      <NewTaskModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setTareaEdit(null) }}
        onSubmit={handleSubmit}
        miembros={miembros}
        defaultEstado={defaultEstado}
        defaultMe={session?.id}
        tareaEdit={tareaEdit}
      />
    </div>
  )
}

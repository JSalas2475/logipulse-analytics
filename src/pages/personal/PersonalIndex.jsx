import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, GraduationCap } from 'lucide-react'
import {
  getPendientesPersonalCombo, createPendiente, updatePendiente, deletePendiente,
  reordenarColumna,
} from '../../lib/pendientesStorage'
import { getMiembrosEquipo } from '../../lib/teamStorage'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import KanbanBoard from '../../components/team/KanbanBoard'
import NewTaskModal from '../../components/team/NewTaskModal'
import ProjectFilter, { getProjectKey } from '../../components/personal/ProjectFilter'
import CanvasOtpModal from '../../components/personal/CanvasOtpModal'

const CANVAS_OWNER_EMAIL = import.meta.env.VITE_CANVAS_OWNER_EMAIL ?? ''

/**
 * Personal — Kanban personal con:
 *   - Pendientes personales (scope=personal)
 *   - Tareas del Team Kanban asignadas a este user
 *   - Tareas sincronizadas desde Canvas (external_source='canvas')
 *
 * Filtros por proyecto operativo (Capstone, NorthLine, GulfFreight, MidwestDC).
 * UI 100% espejada del Team Kanban (mismas columnas, mismo drag&drop).
 */
export default function PersonalIndex() {
  const toast = useToast()
  const { session } = useAuth()

  const isCanvasOwner = CANVAS_OWNER_EMAIL && session?.email === CANVAS_OWNER_EMAIL

  const [tareas, setTareas]               = useState([])
  const [miembros, setMiembros]           = useState([])
  const [loading, setLoading]             = useState(true)
  const [modalOpen, setModalOpen]         = useState(false)
  const [tareaEdit, setTareaEdit]         = useState(null)
  const [defaultEstado, setDefaultEstado] = useState('pendiente')
  const [lastSync, setLastSync]           = useState(null)

  // Proyectos activos en el filtro (vacío = mostrar todos)
  const [activeProjects, setActiveProjects] = useState([])

  // ── Carga inicial ─────────────────────────────────────────────
  async function cargarTareas() {
    if (!session?.id) return
    const data = await getPendientesPersonalCombo(session.id)
    setTareas(data)
    setLoading(false)
  }

  async function cargarMiembros() {
    const data = await getMiembrosEquipo()
    setMiembros(data)
  }

  async function cargarUltimaSync() {
    if (!session?.id || !isCanvasOwner) return
    const { data } = await supabase
      .from('canvas_sync_log')
      .select('started_at, finished_at, status, items_updated, error_message')
      .eq('user_id', session.id)
      .order('started_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    setLastSync(data ?? null)
  }

  useEffect(() => {
    if (!session?.id) return
    cargarTareas()
    cargarMiembros()
    if (isCanvasOwner) cargarUltimaSync()

    // Realtime: cualquier cambio en pendientes refresca
    const channel = supabase
      .channel('pendientes-personal-kanban')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'pendientes' },
        () => cargarTareas(),
      )
      .subscribe()

    let logChannel = null
    if (isCanvasOwner) {
      logChannel = supabase
        .channel('canvas-sync-log-personal-kanban')
        .on('postgres_changes',
          { event: '*', schema: 'public', table: 'canvas_sync_log', filter: `user_id=eq.${session.id}` },
          () => cargarUltimaSync(),
        )
        .subscribe()
    }

    return () => {
      supabase.removeChannel(channel)
      if (logChannel) supabase.removeChannel(logChannel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id, isCanvasOwner])

  // ── Project filter: agrupa por proyecto + cuenta ──────────────
  const projects = useMemo(() => {
    const counts = new Map()
    for (const t of tareas) {
      const key = getProjectKey(t, session?.empresa_nombre)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    const labels = { tec: 'Capstone', liquid_solutions: 'NorthLine', liverpool: 'GulfFreight', ezorr: 'MidwestDC' }
    const order = ['tec', 'liquid_solutions', 'liverpool', 'ezorr']
    return Array.from(counts.entries())
      .map(([key, count]) => ({ key, label: labels[key] ?? key, count }))
      .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key))
  }, [tareas, session?.empresa_nombre])

  const tareasVisibles = useMemo(() => {
    if (activeProjects.length === 0) return tareas
    return tareas.filter(t => activeProjects.includes(getProjectKey(t, session?.empresa_nombre)))
  }, [tareas, activeProjects, session?.empresa_nombre])

  // ── Handlers de Kanban (drag, create, edit, delete, toggle subtarea) ──
  const handleMoveCard = async (tareaId, nuevoEstado) => {
    // Drop en el body de una columna (no sobre una card específica) → cross-column
    // simple. Limpiamos posicion para que la card auto-sortee en la nueva columna,
    // apareciendo abajo del bloque de cards pinned manualmente (si las hay).
    setTareas(prev => prev.map(t =>
      t.id === tareaId ? { ...t, estado: nuevoEstado, posicion: null } : t,
    ))
    const { error } = await updatePendiente(tareaId, { estado: nuevoEstado, posicion: null })
    if (error) {
      toast.error('No se pudo mover la tarea')
      cargarTareas()
    }
  }

  /**
   * Reorder dentro de columna (o cross-column con target específico).
   * Estrategia: tomar el orden visual actual de la columna destino, sacar la
   * card arrastrada (si ya estaba ahí), insertarla en la posición resultante
   * de (target + 'above'|'below'), y reasignar posiciones secuenciales 0..N-1
   * a TODA la columna. Bulk update.
   */
  const handleReorder = async (draggedId, targetEstado, targetCardId, position) => {
    if (!draggedId || !targetCardId) return

    // Sort actual de la columna destino (mismo que aplica KanbanBoard)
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

    const sinArrastrada = enColumna.filter(t => t.id !== draggedId)
    const targetIdxNuevo = sinArrastrada.findIndex(t => t.id === targetCardId)
    if (targetIdxNuevo === -1) return

    const insertAt = position === 'above' ? targetIdxNuevo : targetIdxNuevo + 1

    // Card arrastrada (puede venir de otra columna)
    const dragged = tareas.find(t => t.id === draggedId)
    if (!dragged) return
    const draggedConEstado = { ...dragged, estado: targetEstado }

    const ordenado = [
      ...sinArrastrada.slice(0, insertAt),
      draggedConEstado,
      ...sinArrastrada.slice(insertAt),
    ]

    // Asignar posiciones 0..N-1
    const updates = ordenado.map((t, i) => ({
      id:       t.id,
      posicion: i,
      ...(t.id === draggedId && dragged.estado !== targetEstado ? { estado: targetEstado } : {}),
    }))

    // Optimistic update local
    const updatesById = new Map(updates.map(u => [u.id, u]))
    setTareas(prev => prev.map(t => {
      const u = updatesById.get(t.id)
      if (!u) return t
      return { ...t, posicion: u.posicion, ...(u.estado ? { estado: u.estado } : {}) }
    }))

    // Persistir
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
    // Si el proyecto es "liquid_solutions" Y el user pertenece a una empresa →
    // la tarea es ALSO de team (se ve en /team Kanban y en /personal del user).
    // Si es ezorr/tec/liverpool → puramente personal (empresa_id null).
    const goesToTeam   = datos.proyecto === 'liquid_solutions' && Boolean(session?.empresa_id)
    const empresa_id   = goesToTeam ? session.empresa_id : null
    // Asignados: si va a team y no hay nadie asignado, agregar al menos al user
    const asignados    = (Array.isArray(datos.asignados) && datos.asignados.length > 0)
      ? datos.asignados
      : [session.id]

    if (tareaEdit) {
      const editId  = tareaEdit.id
      const payload = { ...datos, empresa_id, asignados }
      setTareas(prev => prev.map(t => t.id === editId ? { ...t, ...payload } : t))
      const { data, error } = await updatePendiente(editId, payload)
      if (error) {
        toast.error('No se pudo actualizar')
        cargarTareas()
      } else {
        toast.success('Tarea actualizada')
        if (data) setTareas(prev => prev.map(t => t.id === editId ? data : t))
      }
    } else {
      // Para crear, isTeam controla si createPendiente resuelve empresa_id del perfil.
      const { data, error } = await createPendiente({ ...datos, asignados, isTeam: goesToTeam })
      if (error) {
        toast.error('No se pudo crear la tarea')
      } else {
        toast.success(goesToTeam ? 'Tarea creada (visible en Team Kanban)' : 'Tarea creada')
        if (data) setTareas(prev => [data, ...prev])
      }
    }
    setModalOpen(false)
    setTareaEdit(null)
  }

  const handleDelete = async (tarea) => {
    const removedId = tarea.id
    setTareas(prev => prev.filter(t => t.id !== removedId))
    const { error } = await deletePendiente(removedId)
    if (error) {
      toast.error('No se pudo eliminar')
      cargarTareas()
    } else {
      toast.success('Tarea eliminada')
    }
  }

  // Vacía la columna Completado — borra todas las tareas completadas
  // que están actualmente en la vista (personales + team asignadas + canvas/jira).
  const handleClearCompleted = async () => {
    const completadas = tareasVisibles.filter(t => t.estado === 'completado')
    if (completadas.length === 0) return

    // Optimistic — quitar del state inmediatamente
    const ids = completadas.map(t => t.id)
    setTareas(prev => prev.filter(t => !ids.includes(t.id)))

    const { error } = await supabase
      .from('pendientes')
      .delete()
      .in('id', ids)

    if (error) {
      toast.error('No se pudieron borrar todas')
      cargarTareas()
    } else {
      toast.success(`${completadas.length} tarea${completadas.length === 1 ? '' : 's'} eliminada${completadas.length === 1 ? '' : 's'}`)
    }
  }

  const handleToggleSubtarea = async (tarea, subId) => {
    const nuevas = (tarea.subtareas ?? []).map(s =>
      s.id === subId ? { ...s, completado: !s.completado } : s,
    )
    setTareas(prev => prev.map(t => t.id === tarea.id ? { ...t, subtareas: nuevas } : t))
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
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">Personal</h1>
          <p className="text-text-muted text-sm mt-1">
            Tu Kanban personal — pendientes propias + del equipo asignadas a ti + Canvas
          </p>
        </div>

        <button
          onClick={() => handleOpenNew('pendiente')}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} strokeWidth={2.5} />
          Nuevo pendiente
        </button>
      </motion.div>

      {/* Banner Canvas Sync (solo dueño) */}
      {isCanvasOwner && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="card flex items-center gap-3 py-3 px-4 border-accent/20"
        >
          <div className="w-9 h-9 rounded-full bg-accent-light flex items-center justify-center shrink-0">
            <GraduationCap size={16} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-text-primary text-xs font-semibold">
              Canvas Tec — sincronización automática
            </p>
            <p className="text-text-muted text-[11px] mt-0.5 truncate">
              {!lastSync && 'Esperando primera sincronización…'}
              {lastSync?.status === 'success' && (
                <>
                  Última sync: {new Date(lastSync.finished_at ?? lastSync.started_at).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  {' · '}{lastSync.items_updated ?? 0} tareas actualizadas
                </>
              )}
              {lastSync?.status === 'running' && 'Sincronizando ahora…'}
              {lastSync?.status === 'otp_timeout' && '⚠️ Última sync esperó OTP y expiró'}
              {lastSync?.status === 'error' && `⚠️ Error: ${lastSync.error_message ?? 'desconocido'}`}
            </p>
          </div>
        </motion.div>
      )}

      {/* Filtro por proyecto */}
      {!loading && projects.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <ProjectFilter
            projects={projects}
            activeFilters={activeProjects}
            onToggle={(key) =>
              setActiveProjects(prev =>
                prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key],
              )
            }
            onClear={() => setActiveProjects([])}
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
            tareas={tareasVisibles}
            miembros={miembros}
            onMoveCard={handleMoveCard}
            onReorder={handleReorder}
            onAddNew={handleOpenNew}
            onCardClick={handleOpenEdit}
            onCardDelete={handleDelete}
            onToggleSubtarea={handleToggleSubtarea}
            onClearCompleted={handleClearCompleted}
          />
        )}
      </motion.div>

      {/* Modal Crear/Editar — reusa el de Team */}
      <NewTaskModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setTareaEdit(null) }}
        onSubmit={handleSubmit}
        miembros={miembros}
        defaultEstado={defaultEstado}
        defaultMe={session?.id}
        tareaEdit={tareaEdit}
      />

      {/* Modal OTP de Canvas — solo para el dueño */}
      {isCanvasOwner && <CanvasOtpModal userId={session.id} />}
    </div>
  )
}

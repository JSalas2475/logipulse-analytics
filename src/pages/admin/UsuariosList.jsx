import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Edit, Power, Users, Trash2 } from 'lucide-react'
import { getPerfiles, getEmpresas, toggleUsuarioEstado, eliminarUsuario } from '../../lib/storage'
import { ROL_LABELS } from '../../data/mockData'
import { useToast } from '../../components/ui/Toast'
import { useAuth } from '../../context/AuthContext'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
}
const rowVariants = {
  hidden:   { opacity: 0, y: 8 },
  visible:  { opacity: 1, y: 0, transition: { duration: 0.18 } },
}

const ROL_BADGE_VARIANT = {
  superadmin: 'accent',
  admin:      'info',
  usuario:    'default',
}

export default function UsuariosList() {
  const navigate        = useNavigate()
  const toast           = useToast()
  const { session }     = useAuth()

  const [perfiles, setPerfiles]           = useState([])
  const [empresas, setEmpresas]           = useState([])
  const [loading, setLoading]             = useState(true)
  const [busqueda, setBusqueda]           = useState('')
  const [filtroEmpresa, setFiltroEmpresa] = useState('todas')
  const [filtroEstado, setFiltroEstado]   = useState('todos')
  const [modalEliminar, setModalEliminar] = useState(null)
  const [eliminando, setEliminando]       = useState(false)

  const cargar = async () => {
    const [p, e] = await Promise.all([getPerfiles(), getEmpresas()])
    setPerfiles(p)
    setEmpresas(e)
    setLoading(false)
  }

  useEffect(() => { cargar() }, [])

  const handleToggle = async (id, nombre, activo) => {
    await toggleUsuarioEstado(id)
    await cargar()
    toast.info(`${nombre}: ${!activo ? 'usuario activado' : 'usuario desactivado'}`)
  }

  const pedirEliminar = (usuario) => {
    if (usuario.id === session?.id) {
      toast.error('No puedes eliminar tu propia cuenta.')
      return
    }
    setModalEliminar({ id: usuario.id, nombre: usuario.nombre })
  }

  const confirmarEliminar = async () => {
    if (!modalEliminar) return
    setEliminando(true)
    const { error } = await eliminarUsuario(modalEliminar.id)
    setEliminando(false)
    if (error) {
      toast.error('Error al eliminar el usuario.')
    } else {
      toast.success('Usuario eliminado correctamente.')
      setModalEliminar(null)
      await cargar()
    }
  }

  const usuariosFiltrados = perfiles.filter(u => {
    const q = busqueda.toLowerCase()
    const coincideBusqueda = (u.nombre ?? '').toLowerCase().includes(q) ||
                             (u.email ?? '').toLowerCase().includes(q)
    const coincideEmpresa = filtroEmpresa === 'todas' ||
                            (filtroEmpresa === 'liquid' && !u.empresa_id) ||
                            u.empresa_id === filtroEmpresa
    const coincideEstado = filtroEstado === 'todos' ||
                           (filtroEstado === 'activo'   &&  u.activo) ||
                           (filtroEstado === 'inactivo' && !u.activo)
    return coincideBusqueda && coincideEmpresa && coincideEstado
  })

  if (loading) {
    return (
      <div className="p-6 space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-12 rounded-lg bg-bg-tertiary animate-pulse" />
        ))}
      </div>
    )
  }

  const sinDatos = perfiles.length === 0

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Barra de acciones */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
          <div className="relative">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Buscar usuario..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="input pl-10 w-60"
            />
          </div>

          <select value={filtroEmpresa} onChange={(e) => setFiltroEmpresa(e.target.value)} className="input w-52">
            <option value="todas">Todas las empresas</option>
            <option value="liquid">Plataforma (interno)</option>
            {empresas.map(e => (
              <option key={e.id} value={e.id}>{e.nombre}</option>
            ))}
          </select>

          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className="input w-40">
            <option value="todos">Todos</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </div>

        <button
          onClick={() => navigate('/admin/usuarios/nuevo')}
          className="btn-primary flex items-center gap-2 shrink-0"
        >
          <Plus size={15} strokeWidth={2.5} />
          Nuevo usuario
        </button>
      </div>

      {sinDatos ? (
        <EmptyState
          icon={Users}
          title="Sin usuarios registrados"
          description="Agrega el primer usuario para comenzar."
          ctaLabel="Nuevo usuario"
          onCta={() => navigate('/admin/usuarios/nuevo')}
        />
      ) : usuariosFiltrados.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Sin resultados"
          description="No se encontraron usuarios con los filtros aplicados."
          ctaLabel="Limpiar filtros"
          onCta={() => { setBusqueda(''); setFiltroEmpresa('todas'); setFiltroEstado('todos') }}
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-6 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Nombre</th>
                  <th className="text-left px-4 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Rol</th>
                  <th className="text-left px-4 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Empresa</th>
                  <th className="text-left px-4 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Módulos</th>
                  <th className="text-center px-4 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Estado</th>
                  <th className="text-right px-6 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <motion.tbody variants={containerVariants} initial="hidden" animate="visible">
                <AnimatePresence>
                  {usuariosFiltrados.map((usuario) => {
                    const empresaNombre = usuario.empresa_id
                      ? (empresas.find(e => e.id === usuario.empresa_id)?.nombre ?? usuario.empresa_nombre ?? '—')
                      : (usuario.empresa_nombre ?? 'Flow')
                    const inicial = (usuario.nombre ?? '?').trim()[0]?.toUpperCase() ?? '?'
                    return (
                      <motion.tr
                        key={usuario.id}
                        variants={rowVariants}
                        layout
                        className="border-b border-border last:border-0 hover:bg-bg-tertiary/40 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-pastel-mint flex items-center justify-center text-tone-mint font-bold text-sm shrink-0">
                              {inicial}
                            </div>
                            <div>
                              <p className="text-text-primary font-semibold">{usuario.nombre}</p>
                              <p className="text-text-muted text-xs mt-0.5">{usuario.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Badge
                            label={ROL_LABELS[usuario.rol] ?? usuario.rol}
                            variant={usuario.rol === 'superadmin' ? 'lavender' : 'blue'}
                          />
                        </td>
                        <td className="px-4 py-4 text-text-secondary text-sm">{empresaNombre}</td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {(usuario.modulos_asignados ?? []).map(m => (
                              <Badge key={m} label={m} variant="lavender" size="sm" />
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <Badge
                            label={usuario.activo ? 'Activo' : 'Inactivo'}
                            variant={usuario.activo ? 'mint' : 'default'}
                          />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => navigate(`/admin/usuarios/${usuario.id}`)}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-accent hover:bg-accent-light transition-all"
                              title="Editar"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleToggle(usuario.id, usuario.nombre, usuario.activo)}
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                usuario.activo
                                  ? 'text-text-muted hover:text-error hover:bg-error-bg'
                                  : 'text-text-muted hover:text-success hover:bg-success-bg'
                              }`}
                              title={usuario.activo ? 'Desactivar' : 'Activar'}
                            >
                              <Power size={14} />
                            </button>
                            <button
                              onClick={() => pedirEliminar(usuario)}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-error hover:bg-error-bg transition-all"
                              title="Eliminar"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })}
                </AnimatePresence>
              </motion.tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-border bg-bg-tertiary/30 text-xs text-text-muted">
            {usuariosFiltrados.length} {usuariosFiltrados.length === 1 ? 'usuario' : 'usuarios'} encontrados
          </div>
        </div>
      )}

      <Modal
        open={modalEliminar !== null}
        onClose={() => setModalEliminar(null)}
        title="Eliminar usuario"
        size="sm"
      >
        <p className="text-text-secondary text-sm mb-6">
          ¿Estás seguro de que deseas eliminar a{' '}
          <span className="font-semibold text-text-primary">{modalEliminar?.nombre}</span>?
          Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setModalEliminar(null)}
            className="btn-secondary"
            disabled={eliminando}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmarEliminar}
            disabled={eliminando}
            className="px-4 py-2 rounded-md text-sm font-medium bg-error text-white hover:bg-error/90 transition-colors flex items-center gap-2"
          >
            {eliminando && <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            Eliminar
          </button>
        </div>
      </Modal>
    </div>
  )
}

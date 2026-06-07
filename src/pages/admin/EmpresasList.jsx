import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Eye, Edit, Power, Building2 } from 'lucide-react'
import { getEmpresas, toggleEmpresaEstado } from '../../lib/storage'
import { MODULE_LABELS } from '../../data/mockData'
import { useToast } from '../../components/ui/Toast'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'

const TODOS_LOS_MODULOS = ['FIN', 'MKT', 'DO', 'LGL']

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
}
const rowVariants = {
  hidden:   { opacity: 0, y: 8 },
  visible:  { opacity: 1, y: 0, transition: { duration: 0.18 } },
}

export default function EmpresasList() {
  const navigate = useNavigate()
  const toast    = useToast()

  const [empresas, setEmpresas]           = useState([])
  const [loading, setLoading]             = useState(true)
  const [busqueda, setBusqueda]           = useState('')
  const [filtroEstado, setFiltroEstado]   = useState('todas')
  const [filtroModulo, setFiltroModulo]   = useState('todos')

  const cargar = async () => {
    const data = await getEmpresas()
    setEmpresas(data)
    setLoading(false)
  }

  useEffect(() => { cargar() }, [])

  const handleToggle = async (id, nombreEmpresa, estadoActual) => {
    const actualizada = await toggleEmpresaEstado(id)
    await cargar()
    const nuevoEstado = actualizada?.estado ?? (estadoActual === 'activa' ? 'inactiva' : 'activa')
    toast.info(`${nombreEmpresa}: ${nuevoEstado === 'activa' ? 'empresa activada' : 'empresa desactivada'}`)
  }

  const empresasFiltradas = empresas.filter(e => {
    const q = busqueda.toLowerCase()
    const coincideBusqueda = (e.nombre ?? '').toLowerCase().includes(q) ||
                             (e.industria ?? '').toLowerCase().includes(q)
    const coincideEstado   = filtroEstado === 'todas' || e.estado === filtroEstado
    const coincideModulo   = filtroModulo === 'todos' || (e.modulos_habilitados ?? []).includes(filtroModulo)
    return coincideBusqueda && coincideEstado && coincideModulo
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

  const sinDatos = empresas.length === 0

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Barra de acciones */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
          <div className="relative">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Buscar empresa..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="input pl-10 w-64"
            />
          </div>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className="input w-44">
            <option value="todas">Todos los estados</option>
            <option value="activa">Activa</option>
            <option value="inactiva">Inactiva</option>
          </select>
          <select value={filtroModulo} onChange={(e) => setFiltroModulo(e.target.value)} className="input w-48">
            <option value="todos">Todos los módulos</option>
            {TODOS_LOS_MODULOS.map(m => (
              <option key={m} value={m}>{MODULE_LABELS[m]}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => navigate('/admin/empresas/nueva')}
          className="btn-primary flex items-center gap-2 shrink-0"
        >
          <Plus size={15} strokeWidth={2.5} />
          Nueva empresa
        </button>
      </div>

      {sinDatos ? (
        <EmptyState
          icon={Building2}
          title="Sin empresas registradas"
          description="Agrega la primera empresa para comenzar."
          ctaLabel="Nueva empresa"
          onCta={() => navigate('/admin/empresas/nueva')}
        />
      ) : empresasFiltradas.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Sin resultados"
          description="No se encontraron empresas con los filtros aplicados."
          ctaLabel="Limpiar filtros"
          onCta={() => { setBusqueda(''); setFiltroEstado('todas'); setFiltroModulo('todos') }}
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-6 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Empresa</th>
                  <th className="text-left px-4 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Industria</th>
                  <th className="text-left px-4 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Módulos</th>
                  <th className="text-center px-4 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Estado</th>
                  <th className="text-right px-6 py-4 text-text-muted font-semibold text-xs uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <motion.tbody variants={containerVariants} initial="hidden" animate="visible">
                <AnimatePresence>
                  {empresasFiltradas.map((empresa) => (
                    <motion.tr
                      key={empresa.id}
                      variants={rowVariants}
                      layout
                      className="border-b border-border last:border-0 hover:bg-bg-tertiary/40 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-pastel-lavender flex items-center justify-center shrink-0">
                            <Building2 size={16} className="text-tone-lavender" />
                          </div>
                          <div>
                            <p className="text-text-primary font-semibold">{empresa.nombre}</p>
                            <p className="text-text-muted text-xs mt-0.5">{empresa.ciudad}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-text-secondary text-sm">{empresa.industria ?? '—'}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {(empresa.modulos_habilitados ?? []).map(m => (
                            <Badge key={m} label={m} variant="lavender" size="sm" />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge
                          label={empresa.estado === 'activa' ? 'Activa' : 'Inactiva'}
                          variant={empresa.estado === 'activa' ? 'mint' : 'default'}
                        />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => navigate(`/admin/empresas/${empresa.id}`)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-accent hover:bg-accent-light transition-all"
                            title="Editar"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => navigate(`/admin/empresas/${empresa.id}`)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-tone-blue hover:bg-pastel-blue transition-all"
                            title="Ver usuarios"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            onClick={() => handleToggle(empresa.id, empresa.nombre, empresa.estado)}
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                              empresa.estado === 'activa'
                                ? 'text-text-muted hover:text-error hover:bg-error-bg'
                                : 'text-text-muted hover:text-success hover:bg-success-bg'
                            }`}
                            title={empresa.estado === 'activa' ? 'Desactivar' : 'Activar'}
                          >
                            <Power size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </motion.tbody>
            </table>
          </div>
          <div className="px-6 py-3 border-t border-border text-xs text-text-muted">
            {empresasFiltradas.length} {empresasFiltradas.length === 1 ? 'empresa' : 'empresas'} encontradas
          </div>
        </div>
      )}
    </div>
  )
}

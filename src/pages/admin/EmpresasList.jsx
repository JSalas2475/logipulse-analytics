import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Edit, Power, Building2 } from 'lucide-react'
import { getEmpresas, toggleEmpresaEstado } from '../../lib/storage'
import { MODULE_LABELS } from '../../data/mockData'
import { ALL_MODULE_IDS } from '../../config/modules'
import { useToast } from '../../components/ui/Toast'
import StatusBadge from '../../components/ui/StatusBadge'
import DataTable from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'

export default function EmpresasList() {
  const navigate = useNavigate()
  const toast    = useToast()

  const [empresas, setEmpresas]           = useState([])
  const [loading, setLoading]             = useState(true)
  const [busqueda, setBusqueda]           = useState('')
  const [filtroEstado, setFiltroEstado]   = useState('todas')
  const [filtroModulo, setFiltroModulo]   = useState('todos')

  const cargar = async () => {
    try {
      const data = await getEmpresas()
      setEmpresas(data)
    } catch (err) {
      console.error('[EmpresasList]', err)
      toast.error('Could not load companies. Check Edge Functions and superadmin profile.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargar() }, [])

  const handleToggle = async (id, nombreEmpresa, estadoActual) => {
    const actualizada = await toggleEmpresaEstado(id)
    await cargar()
    const nuevoEstado = actualizada?.estado ?? (estadoActual === 'activa' ? 'inactiva' : 'activa')
    toast.info(`${nombreEmpresa}: ${nuevoEstado === 'activa' ? 'company activated' : 'company deactivated'}`)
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

  const columns = [
    { key: 'nombre', label: 'Company', render: e => (
      <div>
        <p className="font-semibold">{e.nombre}</p>
        <p className="text-xs text-text-muted">{e.ciudad}</p>
      </div>
    )},
    { key: 'industria', label: 'Industry', render: e => e.industria ?? '—' },
    { key: 'modulos', label: 'Modules', render: e => (e.modulos_habilitados ?? []).map(m => MODULE_LABELS[m] ?? m).join(', ') },
    { key: 'estado', label: 'Status', render: e => (
      <StatusBadge variant={e.estado === 'activa' ? 'success' : 'neutral'} dot>
        {e.estado === 'activa' ? 'Active' : 'Inactive'}
      </StatusBadge>
    )},
    { key: 'acciones', label: '', render: e => (
      <div className="flex justify-end gap-1">
        <button type="button" onClick={() => navigate(`/admin/empresas/${e.id}`)} className="btn-ghost p-2" title="Edit"><Edit size={14} /></button>
        <button type="button" onClick={() => handleToggle(e.id, e.nombre, e.estado)} className="btn-ghost p-2" title="Toggle"><Power size={14} /></button>
      </div>
    )},
  ]

  return (
    <div className="space-y-6">
      {/* Barra de acciones */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
          <div className="relative">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Search companies..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="input pl-10 w-64"
            />
          </div>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className="input w-44">
            <option value="todas">All statuses</option>
            <option value="activa">Active</option>
            <option value="inactiva">Inactive</option>
          </select>
          <select value={filtroModulo} onChange={(e) => setFiltroModulo(e.target.value)} className="input w-48">
            <option value="todos">All modules</option>
            {ALL_MODULE_IDS.map(m => (
              <option key={m} value={m}>{MODULE_LABELS[m]}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => navigate('/admin/empresas/nueva')}
          className="btn-primary flex items-center gap-2 shrink-0"
        >
          <Plus size={15} strokeWidth={2.5} />
          New company
        </button>
      </div>

      {sinDatos ? (
        <EmptyState
          icon={Building2}
          title="No companies registered"
          description="Add the first company to get started."
          ctaLabel="New company"
          onCta={() => navigate('/admin/empresas/nueva')}
        />
      ) : empresasFiltradas.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No results"
          description="No companies matched the applied filters."
          ctaLabel="Clear filters"
          onCta={() => { setBusqueda(''); setFiltroEstado('todas'); setFiltroModulo('todos') }}
        />
      ) : (
        <>
          <DataTable columns={columns} rows={empresasFiltradas} emptyMessage="No results" keyField="id" />
          <p className="text-xs text-text-muted">{empresasFiltradas.length} companies</p>
        </>
      )}
    </div>
  )
}

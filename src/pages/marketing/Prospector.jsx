import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Search, BookMarked, UserPlus, AlertCircle, Info,
  X, Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import {
  buscarProspectos, getProspectos, saveProspecto, deleteProspecto,
} from '../../lib/prospectingStorage'
import ProspectFilters from '../../components/marketing/prospector/ProspectFilters'
import ProspectTable   from '../../components/marketing/prospector/ProspectTable'
import OutreachModal   from '../../components/marketing/prospector/OutreachModal'
import OutreachHistory from '../../components/marketing/prospector/OutreachHistory'

const FILTROS_INIT = { cargo: '', empresa: '', industria: '', ubicacion: '', tamano: '', keywords: '' }

const TABS = [
  { id: 'busqueda',  label: 'Buscar',    Icon: Search     },
  { id: 'guardados', label: 'Guardados', Icon: BookMarked },
]

export default function Prospector() {
  const { session } = useAuth()
  const toast       = useToast()
  const empresaId   = session?.empresa_id

  const [tab, setTab]                   = useState('busqueda')
  const [filtros, setFiltros]           = useState(FILTROS_INIT)
  const [resultados, setResultados]     = useState([])
  const [guardados, setGuardados]       = useState([])
  const [buscando, setBuscando]         = useState(false)
  const [cargando, setCargando]         = useState(false)
  const [error, setError]               = useState(null)
  const [seleccionados, setSeleccionados] = useState([])
  const [outreachTarget, setOutreachTarget] = useState(null) // Prospecto[] | null
  const [historialPros, setHistorialPros]   = useState(null)  // prospecto | null

  // ── Búsqueda ────────────────────────────────────────────────────────────────
  const handleBuscar = useCallback(async () => {
    setBuscando(true)
    setError(null)
    setSeleccionados([])
    try {
      const res = await buscarProspectos(filtros)
      setResultados(res)
      if (!res.length) setError('Sin resultados. Ajusta los filtros e intenta de nuevo.')
    } catch (e) {
      setError(e.message)
    } finally {
      setBuscando(false)
    }
  }, [filtros])

  // ── Guardados ────────────────────────────────────────────────────────────────
  const cargarGuardados = useCallback(async () => {
    if (!empresaId) return
    setCargando(true)
    const { data } = await getProspectos(empresaId)
    setGuardados(data ?? [])
    setCargando(false)
  }, [empresaId])

  const handleTabChange = (t) => {
    setTab(t)
    setSeleccionados([])
    if (t === 'guardados') cargarGuardados()
  }

  // ── Selección ────────────────────────────────────────────────────────────────
  const lista = tab === 'busqueda' ? resultados : guardados

  const toggleUno = (id) =>
    setSeleccionados(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  const toggleTodos = () =>
    setSeleccionados(prev => prev.length === lista.length ? [] : lista.map(p => p.id))

  // ── Guardar ──────────────────────────────────────────────────────────────────
  const handleGuardar = async (prospecto) => {
    if (!empresaId) return
    const { error: err } = await saveProspecto(empresaId, prospecto)
    if (err) { toast.error('Error al guardar'); return }
    toast.success(`${prospecto.nombre} guardado`)
    setResultados(prev => prev.map(r => r.id === prospecto.id ? { ...r, _guardado: true } : r))
  }

  // ── Eliminar ─────────────────────────────────────────────────────────────────
  const handleEliminar = async (id) => {
    await deleteProspecto(id)
    setGuardados(prev => prev.filter(g => g.id !== id))
    setSeleccionados(prev => prev.filter(x => x !== id))
    toast.success('Prospecto eliminado')
  }

  // ── Outreach ─────────────────────────────────────────────────────────────────
  const abrirOutreach = (prospecto) => setOutreachTarget([prospecto])
  const abrirOutreachSeleccion = () => {
    const targets = lista.filter(p => seleccionados.includes(p.id))
    if (targets.length) setOutreachTarget(targets)
  }

  const handleOutreachSent = () => {
    if (tab === 'guardados') cargarGuardados()
  }

  // ── No empresa ───────────────────────────────────────────────────────────────
  if (!empresaId) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-center p-8">
        <Users size={32} className="text-text-muted" />
        <p className="text-sm font-medium text-text-primary">Sin empresa asignada</p>
        <p className="text-xs text-text-muted">Este módulo requiere estar asignado a una empresa.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Sub-tabs */}
      <div className="border-b border-border bg-bg-secondary shrink-0">
        <nav className="flex items-center gap-0.5 px-6">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => handleTabChange(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors duration-150 ${
                tab === id
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-muted hover:text-text-primary hover:border-border'
              }`}
            >
              <Icon size={14} />
              {label}
              {id === 'guardados' && guardados.length > 0 && (
                <span className="text-xs bg-bg-tertiary text-text-muted px-1.5 py-0.5 rounded-full">{guardados.length}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* ── Tab: Buscar ── */}
        {tab === 'busqueda' && (
          <>
            <ProspectFilters
              filtros={filtros}
              onChange={setFiltros}
              onBuscar={handleBuscar}
              buscando={buscando}
            />

            <div className="flex-1 overflow-y-auto p-6">
              {/* Demo banner */}
              {!import.meta.env.VITE_GOOGLE_CSE_ID && !import.meta.env.VITE_SERPER_API_KEY && (
                <div className="flex items-center gap-2 text-xs text-text-muted bg-bg-tertiary border border-border rounded-lg px-3 py-2 mb-4">
                  <Info size={13} className="shrink-0 text-info" />
                  Modo demo — para búsqueda real agrega <code className="text-accent mx-1">VITE_GOOGLE_CSE_ID</code> en .env.local
                </div>
              )}

              {/* Error */}
              {error && !buscando && (
                <div className="flex items-center gap-2 text-sm text-error bg-error/10 border border-error/30 rounded-lg px-4 py-3 mb-4">
                  <AlertCircle size={15} />
                  {error}
                </div>
              )}

              {/* Toolbar selección */}
              {seleccionados.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between bg-accent/10 border border-accent/30 rounded-lg px-4 py-2.5 mb-4"
                >
                  <p className="text-xs font-medium text-text-primary">
                    {seleccionados.length} prospecto{seleccionados.length > 1 ? 's' : ''} seleccionado{seleccionados.length > 1 ? 's' : ''}
                  </p>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setSeleccionados([])} className="text-xs text-text-muted hover:text-text-primary flex items-center gap-1">
                      <X size={12} /> Limpiar
                    </button>
                    <button onClick={abrirOutreachSeleccion} className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5">
                      <UserPlus size={13} /> Contactar
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Resultados */}
              {resultados.length > 0 && (
                <>
                  <p className="text-xs text-text-muted mb-3">{resultados.length} resultados</p>
                  <ProspectTable
                    prospectos={resultados}
                    seleccionados={seleccionados}
                    onToggle={toggleUno}
                    onToggleAll={toggleTodos}
                    onGuardar={handleGuardar}
                    onOutreach={abrirOutreach}
                    modo="busqueda"
                    cargando={buscando}
                  />
                </>
              )}

              {/* Empty state */}
              {!buscando && !resultados.length && !error && (
                <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
                  <div className="w-14 h-14 rounded-xl bg-bg-tertiary flex items-center justify-center">
                    <Search size={24} className="text-text-muted" />
                  </div>
                  <p className="text-sm font-medium text-text-secondary">Busca prospectos</p>
                  <p className="text-xs text-text-muted max-w-xs leading-relaxed">
                    Usa los filtros de la izquierda. El sistema buscará perfiles de LinkedIn
                    que coincidan con tu criterio.
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── Tab: Guardados ── */}
        {tab === 'guardados' && (
          <div className="flex-1 overflow-y-auto p-6">
            {/* Toolbar selección */}
            {seleccionados.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between bg-accent/10 border border-accent/30 rounded-lg px-4 py-2.5 mb-4"
              >
                <p className="text-xs font-medium text-text-primary">
                  {seleccionados.length} prospecto{seleccionados.length > 1 ? 's' : ''} seleccionado{seleccionados.length > 1 ? 's' : ''}
                </p>
                <div className="flex items-center gap-2">
                  <button onClick={() => setSeleccionados([])} className="text-xs text-text-muted hover:text-text-primary flex items-center gap-1">
                    <X size={12} /> Limpiar
                  </button>
                  <button onClick={abrirOutreachSeleccion} className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5">
                    <UserPlus size={13} /> Contactar
                  </button>
                </div>
              </motion.div>
            )}

            {/* Lista */}
            {guardados.length > 0 && (
              <>
                <p className="text-xs text-text-muted mb-3">{guardados.length} prospectos guardados</p>
                <ProspectTable
                  prospectos={guardados}
                  seleccionados={seleccionados}
                  onToggle={toggleUno}
                  onToggleAll={toggleTodos}
                  onOutreach={abrirOutreach}
                  onVerHistorial={p => setHistorialPros(p)}
                  onEliminar={handleEliminar}
                  modo="guardados"
                  cargando={cargando}
                />
              </>
            )}

            {/* Empty */}
            {!cargando && !guardados.length && (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
                <div className="w-14 h-14 rounded-xl bg-bg-tertiary flex items-center justify-center">
                  <BookMarked size={24} className="text-text-muted" />
                </div>
                <p className="text-sm font-medium text-text-secondary">Sin prospectos guardados</p>
                <p className="text-xs text-text-muted">Busca prospectos y guárdalos aquí para hacer seguimiento.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Outreach Modal ── */}
      <AnimatePresence>
        {outreachTarget && (
          <OutreachModal
            prospectos={outreachTarget}
            empresaId={empresaId}
            onClose={() => setOutreachTarget(null)}
            onOutreachSent={handleOutreachSent}
          />
        )}
      </AnimatePresence>

      {/* ── Historial Modal ── */}
      <AnimatePresence>
        {historialPros && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setHistorialPros(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              onClick={e => e.stopPropagation()}
              className="bg-bg-secondary border border-border rounded-xl w-full max-w-lg max-h-[80vh] flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
                <div>
                  <h3 className="text-sm font-bold text-text-primary">Historial de outreach</h3>
                  <p className="text-xs text-text-muted mt-0.5">{historialPros.nombre}</p>
                </div>
                <button onClick={() => setHistorialPros(null)} className="text-text-muted hover:text-text-primary p-1">
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <OutreachHistory prospectoId={historialPros.id} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

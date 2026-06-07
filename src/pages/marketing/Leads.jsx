import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Building2, User, Trash2, ChevronDown, Loader2, Check } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import { getLeads, saveLead, updateLead, deleteLead, seedLeadsDemo } from '../../lib/marketingStorage'

/* ── Constantes ─────────────────────────────────────────── */
const ETAPAS = ['New', 'Partners', 'Seguimiento constante', 'Proposition', 'Won', 'Paused Service']

const PRIORIDAD_COLOR = {
  'Low':       '#6B7280',
  'Medium':    '#F59E0B',
  'High':      '#F97316',
  'Very High': '#EF4444',
}

const ETAPA_COLOR = {
  'New':                    '#3B82F6',
  'Partners':               '#8B5CF6',
  'Seguimiento constante':  '#F59E0B',
  'Proposition':            '#06B6D4',
  'Won':                    '#22C55E',
  'Paused Service':         '#6B7280',
}

const LEAD_VACIO = {
  nombre: '',
  empresa_contacto: '',
  contacto_nombre: '',
  etapa: 'New',
  prioridad: 'Medium',
  estado: 'Pending',
  vendedor: '',
  notas: '',
}

/* ── LeadModal ───────────────────────────────────────────── */
function LeadModal({ lead, etapaInicial, onClose, onSave }) {
  const [form, setForm] = useState(lead ?? { ...LEAD_VACIO, etapa: etapaInicial ?? 'New' })
  const [guardando, setGuardando] = useState(false)

  const cambiar = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleGuardar = async () => {
    if (!form.nombre.trim()) return
    setGuardando(true)
    await onSave(form)
    setGuardando(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className="bg-bg-secondary border border-border rounded-xl shadow-2xl w-full max-w-md"
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-semibold text-text-primary">
            {lead ? 'Editar lead' : 'Nuevo lead'}
          </h3>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="label">Nombre / Oportunidad *</label>
            <input className="input" value={form.nombre} onChange={e => cambiar('nombre', e.target.value)} placeholder="Ej. Grupo Tracsa opportunity" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Empresa</label>
              <input className="input" value={form.empresa_contacto ?? ''} onChange={e => cambiar('empresa_contacto', e.target.value)} placeholder="Nombre de empresa" />
            </div>
            <div>
              <label className="label">Contacto</label>
              <input className="input" value={form.contacto_nombre ?? ''} onChange={e => cambiar('contacto_nombre', e.target.value)} placeholder="Nombre del contacto" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Etapa</label>
              <div className="relative">
                <select className="input appearance-none pr-8" value={form.etapa} onChange={e => cambiar('etapa', e.target.value)}>
                  {ETAPAS.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="label">Prioridad</label>
              <div className="relative">
                <select className="input appearance-none pr-8" value={form.prioridad} onChange={e => cambiar('prioridad', e.target.value)}>
                  {['Low', 'Medium', 'High', 'Very High'].map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Vendedor</label>
              <input className="input" value={form.vendedor ?? ''} onChange={e => cambiar('vendedor', e.target.value)} placeholder="Nombre del vendedor" />
            </div>
            <div>
              <label className="label">Estado</label>
              <div className="relative">
                <select className="input appearance-none pr-8" value={form.estado} onChange={e => cambiar('estado', e.target.value)}>
                  <option value="Pending">Pending</option>
                  <option value="Won">Won</option>
                  <option value="Lost">Lost</option>
                </select>
                <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              </div>
            </div>
          </div>
          <div>
            <label className="label">Notas</label>
            <textarea className="input min-h-[72px] resize-none" value={form.notas ?? ''} onChange={e => cambiar('notas', e.target.value)} placeholder="Notas internas..." />
          </div>
        </div>

        <div className="flex gap-3 p-5 pt-0">
          <button onClick={handleGuardar} disabled={guardando || !form.nombre.trim()} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50">
            {guardando ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            Guardar
          </button>
          <button onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
        </div>
      </motion.div>
    </div>
  )
}

/* ── LeadCard ────────────────────────────────────────────── */
function LeadCard({ lead, onEdit, onDelete }) {
  const [confirmDel, setConfirmDel] = useState(false)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="bg-bg-secondary border border-border rounded-lg p-3 cursor-pointer hover:border-accent/40 transition-colors group"
      onClick={() => onEdit(lead)}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-text-primary leading-tight line-clamp-2 flex-1">
          {lead.nombre}
        </p>
        <button
          type="button"
          onClick={e => { e.stopPropagation(); setConfirmDel(true) }}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-red-400 shrink-0"
        >
          <Trash2 size={12} />
        </button>
      </div>

      {(lead.empresa_contacto || lead.contacto_nombre) && (
        <div className="mt-1.5 space-y-0.5">
          {lead.empresa_contacto && (
            <div className="flex items-center gap-1 text-xs text-text-muted">
              <Building2 size={10} className="shrink-0" />
              <span className="truncate">{lead.empresa_contacto}</span>
            </div>
          )}
          {lead.contacto_nombre && (
            <div className="flex items-center gap-1 text-xs text-text-muted">
              <User size={10} className="shrink-0" />
              <span className="truncate">{lead.contacto_nombre}</span>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-1.5 mt-2">
        <div
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: PRIORIDAD_COLOR[lead.prioridad] ?? '#6B7280' }}
          title={lead.prioridad}
        />
        <span className="text-[10px] text-text-muted">{lead.prioridad}</span>
        {lead.estado === 'Won' && (
          <span className="ml-auto text-[10px] font-medium text-success bg-success/10 px-1.5 py-0.5 rounded">Won</span>
        )}
      </div>

      {/* Confirm delete overlay */}
      <AnimatePresence>
        {confirmDel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 bg-bg-secondary/95 rounded-lg flex flex-col items-center justify-center gap-2 p-2"
            onClick={e => e.stopPropagation()}
          >
            <p className="text-xs text-text-primary font-medium text-center">¿Eliminar este lead?</p>
            <div className="flex gap-2">
              <button onClick={() => { onDelete(lead.id); setConfirmDel(false) }} className="btn-primary text-xs px-3 py-1 bg-red-500 hover:bg-red-600 border-red-500">Sí</button>
              <button onClick={() => setConfirmDel(false)} className="btn-secondary text-xs px-3 py-1">No</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ── KanbanColumn ────────────────────────────────────────── */
function KanbanColumn({ etapa, leads, onAdd, onEdit, onDelete }) {
  const color = ETAPA_COLOR[etapa] ?? '#6B7280'

  return (
    <div className="flex flex-col min-w-[220px] w-[220px] bg-bg-secondary/40 rounded-xl border border-border">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-xs font-semibold text-text-primary">{etapa}</span>
          <span className="text-xs text-text-muted bg-bg-tertiary px-1.5 py-0.5 rounded-full">{leads.length}</span>
        </div>
        <button
          onClick={() => onAdd(etapa)}
          className="text-text-muted hover:text-accent transition-colors p-0.5 rounded hover:bg-accent/10"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 max-h-[calc(100vh-220px)]">
        <AnimatePresence>
          {leads.map(lead => (
            <div key={lead.id} className="relative">
              <LeadCard lead={lead} onEdit={onEdit} onDelete={onDelete} />
            </div>
          ))}
        </AnimatePresence>
        {leads.length === 0 && (
          <div className="text-center py-6">
            <p className="text-xs text-text-muted">Sin leads</p>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Leads (página principal) ────────────────────────────── */
export default function Leads() {
  const { session } = useAuth()
  const toast = useToast()
  const empresaId     = session?.empresa_id
  const empresaNombre = session?.empresa_nombre

  const [leads, setLeads]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState(null) // null | { lead?, etapaInicial? }

  const cargar = useCallback(async () => {
    if (!empresaId) { setLoading(false); return }
    const data = await getLeads(empresaId)
    setLeads(data)
    setLoading(false)
  }, [empresaId])

  useEffect(() => {
    if (!empresaId) { setLoading(false); return }
    if (empresaNombre === 'LogiPulse Demo') {
      seedLeadsDemo(empresaId).then(cargar)
    } else {
      cargar()
    }
  }, [empresaId, empresaNombre, cargar])

  const handleSave = async (form) => {
    if (form.id) {
      // Editar
      const { data, error } = await updateLead(form.id, {
        nombre:           form.nombre,
        empresa_contacto: form.empresa_contacto || null,
        contacto_nombre:  form.contacto_nombre  || null,
        etapa:            form.etapa,
        prioridad:        form.prioridad,
        estado:           form.estado,
        vendedor:         form.vendedor || null,
        notas:            form.notas    || null,
      })
      if (error) { toast.error('Error al guardar'); return }
      setLeads(prev => prev.map(l => l.id === form.id ? data : l))
      toast.success('Lead actualizado')
    } else {
      // Nuevo
      const { data, error } = await saveLead({
        empresa_id:       empresaId,
        nombre:           form.nombre,
        empresa_contacto: form.empresa_contacto || null,
        contacto_nombre:  form.contacto_nombre  || null,
        etapa:            form.etapa,
        prioridad:        form.prioridad,
        estado:           form.estado,
        vendedor:         form.vendedor || null,
        notas:            form.notas    || null,
      })
      if (error) { toast.error('Error al crear'); return }
      setLeads(prev => [...prev, data])
      toast.success('Lead creado')
    }
    setModal(null)
  }

  const handleDelete = async (id) => {
    const { error } = await deleteLead(id)
    if (error) { toast.error('Error al eliminar'); return }
    setLeads(prev => prev.filter(l => l.id !== id))
    toast.success('Lead eliminado')
  }

  if (loading) {
    return (
      <div className="p-6 space-y-3">
        {[1, 2, 3].map(i => <div key={i} className="h-10 rounded-lg bg-bg-tertiary animate-pulse" />)}
      </div>
    )
  }

  if (!empresaId) {
    return (
      <div className="p-6 flex flex-col items-center justify-center gap-3 text-center">
        <p className="text-text-primary font-medium">Sin empresa asignada</p>
        <p className="text-text-muted text-sm max-w-xs">Tu cuenta no tiene empresa asignada.</p>
      </div>
    )
  }

  const leadsPorEtapa = ETAPAS.reduce((acc, e) => {
    acc[e] = leads.filter(l => l.etapa === e)
    return acc
  }, {})

  return (
    <>
      <div className="p-6 flex flex-col gap-4 h-full">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">Pipeline de Leads</h2>
            <p className="text-sm text-text-muted mt-0.5">{leads.length} leads en total</p>
          </div>
          <button
            onClick={() => setModal({ etapaInicial: 'New' })}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={15} />
            Nuevo lead
          </button>
        </div>

        {/* Kanban */}
        <div className="flex gap-4 overflow-x-auto pb-4 flex-1">
          {ETAPAS.map(etapa => (
            <KanbanColumn
              key={etapa}
              etapa={etapa}
              leads={leadsPorEtapa[etapa]}
              onAdd={(e) => setModal({ etapaInicial: e })}
              onEdit={(lead) => setModal({ lead })}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {modal && (
          <LeadModal
            key="lead-modal"
            lead={modal.lead}
            etapaInicial={modal.etapaInicial}
            onClose={() => setModal(null)}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </>
  )
}

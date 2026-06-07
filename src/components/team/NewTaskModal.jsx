import { useState, useEffect } from 'react'
import { Check, ChevronDown, X, Search, Plus, Trash2, GripVertical, GraduationCap, Briefcase, Building2, UserCircle, Link as LinkIcon } from 'lucide-react'
import Modal from '../ui/Modal'
import { PRIORIDADES, ESTADOS } from '../../lib/pendientesStorage'
import { getInitials, getAvatarColor } from '../../lib/teamStorage'

// Proyectos disponibles para categorizar manualmente una tarea
const PROYECTOS = [
  { value: 'tec',              label: 'Capstone',    icon: GraduationCap, tone: 'lavender' },
  { value: 'liquid_solutions', label: 'NorthLine',   icon: Briefcase,     tone: 'mint' },
  { value: 'liverpool',        label: 'GulfFreight', icon: Building2,     tone: 'pink' },
  { value: 'ezorr',            label: 'MidwestDC',   icon: UserCircle,    tone: 'peach' },
]

/**
 * NewTaskModal — modal de crear/editar tarea con MULTI-RESPONSABLE.
 *
 * Props:
 *   open          — boolean
 *   onClose       — fn
 *   onSubmit      — fn({titulo, descripcion, prioridad, fecha, estado, asignados[]})
 *   miembros      — usuarios disponibles
 *   defaultEstado — estado inicial
 *   defaultMe     — id del usuario logueado (preseleccionado por default)
 *   tareaEdit     — tarea a editar (opcional)
 */
export default function NewTaskModal({
  open,
  onClose,
  onSubmit,
  miembros = [],
  defaultEstado = 'pendiente',
  defaultMe,
  defaultProyecto = 'liquid_solutions',
  showProyecto = true,
  tareaEdit = null,
}) {
  const [form, setForm] = useState({
    titulo:      '',
    descripcion: '',
    prioridad:   'medium',
    fecha:       '',
    estado:      defaultEstado,
    asignados:   [],
    subtareas:   [],
    proyecto:    defaultProyecto,
    links:       [],
  })
  // Input independiente para el link que aún no se ha agregado a la lista
  const [linkDraft, setLinkDraft] = useState('')
  const [errors, setErrors]               = useState({})
  const [saving, setSaving]               = useState(false)
  const [asignDropOpen, setAsignDropOpen] = useState(false)
  const [searchQuery, setSearchQuery]     = useState('')
  const [nuevaSubtarea, setNuevaSubtarea] = useState('')

  // Edición inline del título de una subtarea (click sobre el texto)
  const [editingId, setEditingId]         = useState(null)
  const [editingValue, setEditingValue]   = useState('')

  // Inicializar al abrir
  useEffect(() => {
    if (!open) return
    if (tareaEdit) {
      setForm({
        titulo:      tareaEdit.titulo ?? '',
        descripcion: tareaEdit.descripcion ?? '',
        prioridad:   tareaEdit.prioridad ?? 'medium',
        fecha:       tareaEdit.fecha ?? '',
        estado:      tareaEdit.estado ?? defaultEstado,
        asignados:   tareaEdit.asignados ?? (tareaEdit.asignado_a ? [tareaEdit.asignado_a] : []),
        subtareas:   Array.isArray(tareaEdit.subtareas) ? [...tareaEdit.subtareas] : [],
        proyecto:    tareaEdit.proyecto ?? defaultProyecto,
        links:       Array.isArray(tareaEdit.links) ? [...tareaEdit.links] : [],
      })
    } else {
      setForm({
        titulo:      '',
        descripcion: '',
        prioridad:   'medium',
        fecha:       '',
        estado:      defaultEstado,
        asignados:   defaultMe ? [defaultMe] : [],
        subtareas:   [],
        proyecto:    defaultProyecto,
        links:       [],
      })
    }
    setErrors({})
    setAsignDropOpen(false)
    setSearchQuery('')
    setNuevaSubtarea('')
    setLinkDraft('')
    setEditingId(null)
    setEditingValue('')
  }, [open, tareaEdit, defaultEstado, defaultMe])

  // Normaliza un link: trim + auto-prefija https:// + valida hostname.
  // Devuelve { value } si OK, { error } si inválido, o { empty: true } si está vacío.
  const normalizeLink = (raw) => {
    const t = (raw ?? '').trim()
    if (!t) return { empty: true }
    const withScheme = /^https?:\/\//i.test(t) ? t : `https://${t}`
    try {
      const u = new URL(withScheme)
      if (!u.hostname.includes('.')) throw new Error('hostname inválido')
      return { value: withScheme }
    } catch {
      return { error: 'Link inválido (ej: https://drive.google.com/...)' }
    }
  }

  const addLinkFromDraft = () => {
    const res = normalizeLink(linkDraft)
    if (res.empty) return
    if (res.error) { setErrors(p => ({ ...p, linkDraft: res.error })); return }
    if (form.links.includes(res.value)) {
      setErrors(p => ({ ...p, linkDraft: 'Ese link ya está agregado' }))
      return
    }
    setForm(p => ({ ...p, links: [...p.links, res.value] }))
    setLinkDraft('')
    setErrors(p => ({ ...p, linkDraft: undefined }))
  }

  const removeLink = (idx) => {
    setForm(p => ({ ...p, links: p.links.filter((_, i) => i !== idx) }))
  }

  const handleSave = async () => {
    const e = {}
    if (!form.titulo.trim()) e.titulo = 'Título obligatorio'

    // Si el user dejó algo escrito en el draft sin agregar, intentamos
    // agregarlo silenciosamente. Si es inválido, blockeamos el save.
    let linksFinal = form.links
    const draftTrim = linkDraft.trim()
    if (draftTrim) {
      const res = normalizeLink(draftTrim)
      if (res.error) {
        e.linkDraft = res.error
      } else if (res.value && !linksFinal.includes(res.value)) {
        linksFinal = [...linksFinal, res.value]
      }
    }

    if (Object.keys(e).length) { setErrors(e); return }

    setSaving(true)
    await onSubmit?.({
      titulo:      form.titulo.trim(),
      descripcion: form.descripcion.trim() || null,
      prioridad:   form.prioridad,
      fecha:       form.fecha || null,
      estado:      form.estado,
      asignados:   form.asignados,
      subtareas:   form.subtareas,
      proyecto:    form.proyecto,
      links:       linksFinal,
    })
    setSaving(false)
  }

  // Para mostrar el dominio limpio en la lista de links agregados
  const linkLabel = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, '') }
    catch { return url }
  }

  // Subtareas handlers
  const addSubtarea = () => {
    const titulo = nuevaSubtarea.trim()
    if (!titulo) return
    setForm(p => ({
      ...p,
      subtareas: [
        ...p.subtareas,
        { id: crypto.randomUUID(), titulo, completado: false, orden: p.subtareas.length },
      ],
    }))
    setNuevaSubtarea('')
  }

  const toggleSubtarea = (id) => {
    setForm(p => ({
      ...p,
      subtareas: p.subtareas.map(s =>
        s.id === id ? { ...s, completado: !s.completado } : s,
      ),
    }))
  }

  const removeSubtarea = (id) => {
    setForm(p => ({
      ...p,
      subtareas: p.subtareas.filter(s => s.id !== id),
    }))
  }

  // ── Edición inline del título ─────────────────────────────────
  const startEditingSub = (s) => {
    setEditingId(s.id)
    setEditingValue(s.titulo)
  }

  const saveEditingSub = () => {
    if (!editingId) return
    const nuevo = editingValue.trim()
    setForm(p => ({
      ...p,
      // Si quedó vacío, eliminamos el item (UX típica de checklists)
      subtareas: nuevo
        ? p.subtareas.map(s => s.id === editingId ? { ...s, titulo: nuevo } : s)
        : p.subtareas.filter(s => s.id !== editingId),
    }))
    setEditingId(null)
    setEditingValue('')
  }

  const cancelEditingSub = () => {
    setEditingId(null)
    setEditingValue('')
  }

  const toggleMiembro = (id) => {
    setForm(p => ({
      ...p,
      asignados: p.asignados.includes(id)
        ? p.asignados.filter(x => x !== id)
        : [...p.asignados, id],
    }))
  }

  const removeMiembro = (id) => {
    setForm(p => ({ ...p, asignados: p.asignados.filter(x => x !== id) }))
  }

  const miembrosAsignados = form.asignados
    .map(id => miembros.find(m => m.id === id))
    .filter(Boolean)

  const miembrosFiltrados = miembros.filter(m =>
    !searchQuery || m.nombre.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tareaEdit ? 'Editar tarea' : 'Nueva tarea del equipo'}
      size="md"
    >
      <div className="space-y-4">
        {/* Título */}
        <div>
          <label className="label">Título <span className="text-error">*</span></label>
          <input
            type="text"
            className={`input-square ${errors.titulo ? 'border-error' : ''}`}
            placeholder="¿Qué hay que hacer?"
            value={form.titulo}
            onChange={e => { setForm(p => ({ ...p, titulo: e.target.value })); setErrors(p => ({ ...p, titulo: undefined })) }}
            autoFocus
          />
          {errors.titulo && <p className="text-error text-xs mt-1">{errors.titulo}</p>}
        </div>

        {/* Descripción */}
        <div>
          <label className="label">Descripción (opcional)</label>
          <textarea
            className="input-square resize-none"
            rows={3}
            placeholder="Detalles adicionales..."
            value={form.descripcion}
            onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))}
          />
        </div>

        {/* Responsables (multi-select) */}
        <div>
          <label className="label">
            Responsables {form.asignados.length > 0 && <span className="text-text-muted normal-case">({form.asignados.length})</span>}
          </label>

          {/* Chips de seleccionados */}
          {miembrosAsignados.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {miembrosAsignados.map(m => {
                const c = getAvatarColor(m.id)
                return (
                  <div
                    key={m.id}
                    className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-bg-tertiary"
                  >
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center font-bold text-[9px]"
                      style={{ backgroundColor: c.bg, color: c.fg }}
                    >
                      {getInitials(m.nombre)}
                    </div>
                    <span className="text-text-primary text-xs font-medium">{m.nombre.split(' ')[0]}</span>
                    <button
                      type="button"
                      onClick={() => removeMiembro(m.id)}
                      className="text-text-muted hover:text-error transition-colors -mr-0.5"
                      aria-label={`Quitar ${m.nombre}`}
                    >
                      <X size={11} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}

          {/* Botón para abrir dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAsignDropOpen(o => !o)}
              className="input-square flex items-center justify-between gap-3 text-left"
            >
              <span className="text-text-muted">
                {form.asignados.length === 0 ? 'Asignar responsables...' : 'Agregar más responsables...'}
              </span>
              <ChevronDown size={15} className={`text-text-muted transition-transform ${asignDropOpen ? 'rotate-180' : ''}`} />
            </button>

            {asignDropOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setAsignDropOpen(false)} />
                <div className="absolute left-0 right-0 top-full mt-2 z-20 bg-bg-secondary border border-border rounded-xl shadow-card overflow-hidden">
                  {/* Search */}
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
                    <Search size={14} className="text-text-muted" />
                    <input
                      type="text"
                      placeholder="Buscar miembro..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 bg-transparent text-xs outline-none text-text-primary placeholder:text-text-muted"
                      autoFocus
                    />
                  </div>

                  {/* Lista */}
                  <div className="max-h-[240px] overflow-y-auto p-1">
                    {miembrosFiltrados.length === 0 ? (
                      <p className="text-text-muted text-xs px-3 py-3 text-center">Sin resultados</p>
                    ) : miembrosFiltrados.map(m => {
                      const c = getAvatarColor(m.id)
                      const selected = form.asignados.includes(m.id)
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleMiembro(m.id)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                            selected ? 'bg-accent-light' : 'hover:bg-bg-tertiary'
                          }`}
                        >
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0"
                            style={{ backgroundColor: c.bg, color: c.fg }}
                          >
                            {getInitials(m.nombre)}
                          </div>
                          <span className="flex-1 text-left text-text-primary truncate">{m.nombre}</span>
                          {selected && (
                            <Check size={14} className="text-accent shrink-0" strokeWidth={3} />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Prioridad + Estado */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Prioridad</label>
            <div className="grid grid-cols-2 gap-1.5">
              {PRIORIDADES.map(p => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, prioridad: p.value }))}
                  className={`px-3 py-2 rounded-full text-xs font-semibold transition-all ${
                    form.prioridad === p.value
                      ? `chip-${p.tone} ring-2 ring-accent`
                      : 'bg-bg-tertiary text-text-muted hover:text-text-primary'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Estado inicial</label>
            <select
              className="input-square"
              value={form.estado}
              onChange={e => setForm(p => ({ ...p, estado: e.target.value }))}
            >
              {ESTADOS.map(e => (
                <option key={e.value} value={e.value}>{e.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Proyecto — categoriza la tarea (filter del Personal Kanban) */}
        <div>
          <label className="label">Proyecto</label>
          <div className="grid grid-cols-3 gap-2">
            {PROYECTOS.map(p => {
              const Icon = p.icon
              const active = form.proyecto === p.value
              return (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, proyecto: p.value }))}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition-all ${
                    active
                      ? `chip-${p.tone} ring-2 ring-accent`
                      : 'bg-bg-tertiary text-text-muted hover:text-text-primary'
                  }`}
                >
                  <Icon size={13} strokeWidth={2.2} />
                  {p.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Fecha */}
        <div>
          <label className="label">Fecha (opcional)</label>
          <input
            type="date"
            className="input-square"
            value={form.fecha}
            onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))}
          />
        </div>

        {/* Links manuales (Drive, Notion, Figma, etc.) — varios permitidos */}
        <div>
          <label className="label">
            Links {form.links.length > 0 && (
              <span className="text-text-muted normal-case">({form.links.length})</span>
            )}
          </label>

          {/* Lista de links ya agregados */}
          {form.links.length > 0 && (
            <div className="space-y-1.5 mb-2">
              {form.links.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-bg-tertiary group"
                >
                  <LinkIcon size={13} strokeWidth={2.2} className="text-tone-mint shrink-0" />
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-xs text-text-primary truncate hover:text-accent transition-colors"
                    title={url}
                  >
                    <span className="font-semibold">{linkLabel(url)}</span>
                    <span className="text-text-muted ml-2">{url.replace(/^https?:\/\/(www\.)?[^/]+/, '') || '/'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => removeLink(idx)}
                    className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-full text-text-muted hover:text-error hover:bg-error-bg transition-all flex items-center justify-center shrink-0"
                    aria-label="Quitar link"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Input para agregar uno nuevo */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <LinkIcon
                size={14}
                strokeWidth={2.2}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
              />
              <input
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                className={`input-square pl-9 ${errors.linkDraft ? 'border-error' : ''}`}
                placeholder="https://drive.google.com/..."
                value={linkDraft}
                onChange={e => {
                  setLinkDraft(e.target.value)
                  if (errors.linkDraft) setErrors(p => ({ ...p, linkDraft: undefined }))
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') { e.preventDefault(); addLinkFromDraft() }
                }}
              />
            </div>
            <button
              type="button"
              onClick={addLinkFromDraft}
              disabled={!linkDraft.trim()}
              className="w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center hover:bg-accent-hover transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              aria-label="Agregar link"
            >
              <Plus size={16} strokeWidth={2.5} />
            </button>
          </div>
          {errors.linkDraft
            ? <p className="text-error text-xs mt-1">{errors.linkDraft}</p>
            : <p className="text-text-muted text-[11px] mt-1">
                Agrega varios. Desde la card se abren todos con un clic.
              </p>
          }
        </div>

        {/* Subtareas / checklist */}
        <div>
          <label className="label">
            Checklist {form.subtareas.length > 0 && (
              <span className="text-text-muted normal-case">
                ({form.subtareas.filter(s => s.completado).length}/{form.subtareas.length})
              </span>
            )}
          </label>

          {form.subtareas.length > 0 && (
            <div className="space-y-1.5 mb-2">
              {form.subtareas.map((s) => {
                const isEditing = editingId === s.id
                return (
                  <div key={s.id} className="flex items-center gap-2 group">
                    <button
                      type="button"
                      onClick={() => toggleSubtarea(s.id)}
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                        s.completado
                          ? 'bg-success border-success text-white'
                          : 'border-border-strong hover:border-accent'
                      }`}
                    >
                      {s.completado && <Check size={12} strokeWidth={3.5} />}
                    </button>

                    {isEditing ? (
                      <input
                        type="text"
                        autoFocus
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onBlur={saveEditingSub}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter')  { e.preventDefault(); saveEditingSub() }
                          if (e.key === 'Escape') { e.preventDefault(); cancelEditingSub() }
                        }}
                        className="flex-1 bg-bg-tertiary px-2 py-1 rounded-md text-sm text-text-primary outline-none ring-1 ring-accent"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEditingSub(s)}
                        className={`flex-1 text-left text-sm cursor-text rounded-md px-2 py-1 -mx-2 hover:bg-bg-tertiary transition-colors ${
                          s.completado ? 'text-text-muted line-through' : 'text-text-primary'
                        }`}
                        title="Click para editar"
                      >
                        {s.titulo}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => removeSubtarea(s.id)}
                      className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-full text-text-muted hover:text-error hover:bg-error-bg transition-all flex items-center justify-center"
                      aria-label="Eliminar subtarea"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}

          {/* Input para nueva subtarea */}
          <div className="flex gap-2">
            <input
              type="text"
              className="input-square flex-1"
              placeholder="Agregar paso..."
              value={nuevaSubtarea}
              onChange={(e) => setNuevaSubtarea(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSubtarea() } }}
            />
            <button
              type="button"
              onClick={addSubtarea}
              disabled={!nuevaSubtarea.trim()}
              className="w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center hover:bg-accent-hover transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              aria-label="Agregar paso"
            >
              <Plus size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex justify-end gap-3 pt-3 border-t border-border">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={saving}>
            Cancelar
          </button>
          <button type="button" onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Check size={15} strokeWidth={2.5} />
            }
            {tareaEdit ? 'Guardar cambios' : 'Crear tarea'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Plus, Check } from 'lucide-react'

const PALETTE = [
  '#3B82F6', '#8B5CF6', '#22C55E', '#F97316',
  '#EF4444', '#EAB308', '#EC4899', '#06B6D4',
  '#F59E0B', '#6B7280', '#14B8A6', '#A855F7',
]

export default function TipoDropdown({ tipos, value, onChange, onAddTipo }) {
  const [open, setOpen]           = useState(false)
  const [showForm, setShowForm]   = useState(false)
  const [newNombre, setNewNombre] = useState('')
  const [newColor, setNewColor]   = useState(PALETTE[0])
  const [saving, setSaving]       = useState(false)
  const ref                       = useRef()

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setShowForm(false) } }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selected = tipos.find(t => t.nombre === value)

  const handleSelect = (nombre) => {
    onChange(nombre)
    setOpen(false)
    setShowForm(false)
  }

  const handleAddTipo = async () => {
    if (!newNombre.trim()) return
    setSaving(true)
    const nuevo = await onAddTipo(newNombre.trim(), newColor)
    setSaving(false)
    if (nuevo) {
      onChange(nuevo.nombre)
      setNewNombre('')
      setNewColor(PALETTE[0])
      setShowForm(false)
      setOpen(false)
    }
  }

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => { setOpen(o => !o); setShowForm(false) }}
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-border bg-bg-primary hover:border-accent/50 transition-colors text-sm"
      >
        {selected ? (
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: selected.color }} />
            <span className="text-text-primary font-medium">{selected.nombre}</span>
          </span>
        ) : (
          <span className="text-text-muted">Selecciona un tipo…</span>
        )}
        <ChevronDown size={14} className={`text-text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-border shadow-2xl overflow-hidden"
          style={{ backgroundColor: '#141728' }}>

          {/* Lista de tipos */}
          <div className="max-h-52 overflow-y-auto p-1">
            {tipos.length === 0 && !showForm && (
              <p className="text-xs text-text-muted text-center py-4">Sin tipos aún</p>
            )}
            {tipos.map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelect(t.nombre)}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-bg-tertiary transition-colors text-left"
              >
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
                <span className="text-sm text-text-primary flex-1">{t.nombre}</span>
                {value === t.nombre && <Check size={12} className="text-accent shrink-0" />}
              </button>
            ))}
          </div>

          {/* Separador */}
          <div className="border-t border-border" />

          {/* Formulario nuevo tipo */}
          {showForm ? (
            <div className="p-3 space-y-3">
              <input
                autoFocus
                type="text"
                className="input text-sm w-full"
                placeholder="Nombre del tipo (ej. Reel)"
                value={newNombre}
                onChange={e => setNewNombre(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddTipo()}
              />

              {/* Paleta de colores */}
              <div>
                <p className="text-xs text-text-muted mb-1.5">Color</p>
                <div className="flex flex-wrap gap-1.5">
                  {PALETTE.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewColor(c)}
                      className="w-6 h-6 rounded-full transition-transform hover:scale-110"
                      style={{
                        backgroundColor: c,
                        outline: newColor === c ? `2px solid white` : 'none',
                        outlineOffset: '2px',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="btn-secondary flex-1 text-xs py-1.5">Cancelar</button>
                <button type="button" onClick={handleAddTipo} disabled={!newNombre.trim() || saving}
                  className="btn-primary flex-1 text-xs py-1.5 disabled:opacity-50">
                  {saving ? 'Guardando…' : 'Crear tipo'}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-accent hover:bg-accent/10 transition-colors"
            >
              <Plus size={14} /> Nuevo tipo de contenido
            </button>
          )}
        </div>
      )}
    </div>
  )
}

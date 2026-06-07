import { Search, RotateCcw, Loader2 } from 'lucide-react'

const CARGOS = ['CEO', 'Director General', 'Director Comercial', 'Gerente General', 'CTO', 'CFO', 'VP de Ventas', 'Fundador']
const INDUSTRIAS = [
  '', 'Tecnología', 'Manufactura', 'Construcción', 'Finanzas', 'Salud',
  'Educación', 'Logística', 'Retail', 'Marketing', 'Consultoría', 'Energía', 'Alimentos y Bebidas',
]
const TAMANOS = [
  { value: '', label: 'Cualquier tamaño' },
  { value: '1-10',    label: '1–10 empleados'   },
  { value: '11-50',   label: '11–50 empleados'  },
  { value: '51-200',  label: '51–200 empleados' },
  { value: '201-500', label: '201–500 empleados'},
  { value: '500+',    label: '500+ empleados'   },
]

export default function ProspectFilters({ filtros, onChange, onBuscar, buscando }) {
  const set       = (k, v) => onChange(prev => ({ ...prev, [k]: v }))
  const reset     = () => onChange({ cargo: '', empresa: '', industria: '', ubicacion: '', tamano: '', keywords: '' })
  const hasFilter = Object.values(filtros).some(Boolean)

  const handleKey = (e) => { if (e.key === 'Enter') onBuscar() }

  return (
    <div className="w-60 shrink-0 border-r border-border bg-bg-secondary flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-text-primary">Filtros de búsqueda</p>
          {hasFilter && (
            <button onClick={reset} className="flex items-center gap-1 text-xs text-text-muted hover:text-text-primary transition-colors">
              <RotateCcw size={10} /> Limpiar
            </button>
          )}
        </div>
        <p className="text-xs text-text-muted mt-0.5">Busca perfiles en LinkedIn via Google</p>
      </div>

      {/* Campos */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* Cargo */}
        <div>
          <label className="text-xs font-medium text-text-secondary block mb-1.5">Cargo / Puesto</label>
          <input
            className="input text-sm"
            value={filtros.cargo}
            onChange={e => set('cargo', e.target.value)}
            onKeyDown={handleKey}
            placeholder="CEO, Director…"
          />
          <div className="flex flex-wrap gap-1 mt-1.5">
            {CARGOS.slice(0, 4).map(c => (
              <button
                key={c}
                onClick={() => set('cargo', c)}
                className="text-xs px-2 py-0.5 rounded-full bg-bg-tertiary text-text-muted hover:bg-accent/20 hover:text-accent transition-colors"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Industria */}
        <div>
          <label className="text-xs font-medium text-text-secondary block mb-1.5">Industria</label>
          <select className="input text-sm" value={filtros.industria} onChange={e => set('industria', e.target.value)}>
            {INDUSTRIAS.map(i => <option key={i} value={i}>{i || 'Todas las industrias'}</option>)}
          </select>
        </div>

        {/* Ubicación */}
        <div>
          <label className="text-xs font-medium text-text-secondary block mb-1.5">Ubicación</label>
          <input
            className="input text-sm"
            value={filtros.ubicacion}
            onChange={e => set('ubicacion', e.target.value)}
            onKeyDown={handleKey}
            placeholder="Monterrey, CDMX…"
          />
        </div>

        {/* Empresa */}
        <div>
          <label className="text-xs font-medium text-text-secondary block mb-1.5">Empresa</label>
          <input
            className="input text-sm"
            value={filtros.empresa}
            onChange={e => set('empresa', e.target.value)}
            onKeyDown={handleKey}
            placeholder="Nombre de empresa…"
          />
        </div>

        {/* Tamaño */}
        <div>
          <label className="text-xs font-medium text-text-secondary block mb-1.5">Tamaño de empresa</label>
          <select className="input text-sm" value={filtros.tamano} onChange={e => set('tamano', e.target.value)}>
            {TAMANOS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        {/* Keywords */}
        <div>
          <label className="text-xs font-medium text-text-secondary block mb-1.5">Palabras clave</label>
          <input
            className="input text-sm"
            value={filtros.keywords}
            onChange={e => set('keywords', e.target.value)}
            onKeyDown={handleKey}
            placeholder="ERP, B2B, manufactura…"
          />
        </div>
      </div>

      {/* Buscar */}
      <div className="p-4 border-t border-border shrink-0">
        <button
          onClick={onBuscar}
          disabled={buscando || !hasFilter}
          className="btn-primary w-full flex items-center justify-center gap-2 text-sm disabled:opacity-50"
        >
          {buscando
            ? <><Loader2 size={14} className="animate-spin" /> Buscando…</>
            : <><Search size={14} /> Buscar</>
          }
        </button>
      </div>
    </div>
  )
}

import { Briefcase, MapPin, Building2, Bookmark, BookmarkCheck, MessageCircle, Trash2, History } from 'lucide-react'

const COLORS = ['#6366f1', '#ec4899', '#22c55e', '#f59e0b', '#3b82f6', '#a855f7', '#14b8a6', '#ef4444']

function Avatar({ nombre }) {
  const initials = (nombre ?? '?').split(' ').slice(0, 2).map(n => n[0] ?? '').join('').toUpperCase()
  const color    = COLORS[(nombre?.charCodeAt(0) ?? 0) % COLORS.length]
  return (
    <div
      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  )
}

function EstadoBadge({ estado }) {
  const map = {
    nuevo:       'bg-bg-tertiary text-text-muted',
    contactado:  'bg-info/15 text-info',
    respondio:   'bg-success/15 text-success',
    descartado:  'bg-error/15 text-error',
  }
  const labels = { nuevo: 'Nuevo', contactado: 'Contactado', respondio: 'Respondió', descartado: 'Descartado' }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[estado] ?? map.nuevo}`}>
      {labels[estado] ?? estado}
    </span>
  )
}

export default function ProspectTable({ prospectos, seleccionados, onToggle, onToggleAll, onGuardar, onOutreach, onVerHistorial, onEliminar, modo, cargando }) {
  if (cargando) {
    return (
      <div className="space-y-2 p-1">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-16 rounded-lg bg-bg-tertiary animate-pulse" />
        ))}
      </div>
    )
  }

  if (!prospectos.length) return null

  const todosSeleccionados = prospectos.every(p => seleccionados.includes(p.id))

  return (
    <div className="space-y-2">
      {/* Select all */}
      <div className="flex items-center gap-3 px-1 pb-1">
        <button
          onClick={onToggleAll}
          className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
            todosSeleccionados ? 'bg-accent border-accent' : 'border-border-strong hover:border-accent'
          }`}
        >
          {todosSeleccionados && (
            <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
        <span className="text-xs text-text-muted">
          {seleccionados.length > 0 ? `${seleccionados.length} seleccionados` : 'Seleccionar todos'}
        </span>
      </div>

      {prospectos.map(p => (
        <ProspectRow
          key={p.id}
          prospecto={p}
          seleccionado={seleccionados.includes(p.id)}
          onToggle={() => onToggle(p.id)}
          onGuardar={onGuardar ? () => onGuardar(p) : null}
          onOutreach={() => onOutreach(p)}
          onVerHistorial={onVerHistorial ? () => onVerHistorial(p) : null}
          onEliminar={onEliminar ? () => onEliminar(p.id) : null}
          modo={modo}
        />
      ))}
    </div>
  )
}

function ProspectRow({ prospecto: p, seleccionado, onToggle, onGuardar, onOutreach, onVerHistorial, onEliminar, modo }) {
  return (
    <div
      onClick={onToggle}
      className={`card p-3 cursor-pointer transition-all duration-150 ${
        seleccionado ? 'border-accent/50 bg-accent/5' : 'hover:border-border-strong'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Checkbox */}
        <div
          onClick={e => { e.stopPropagation(); onToggle() }}
          className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
            seleccionado ? 'bg-accent border-accent' : 'border-border-strong'
          }`}
        >
          {seleccionado && (
            <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>

        <Avatar nombre={p.nombre} />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-text-primary truncate">{p.nombre}</p>
            {modo === 'guardados' && p.estado && <EstadoBadge estado={p.estado} />}
          </div>
          <p className="text-xs text-text-secondary truncate">{p.cargo}</p>
          <div className="flex items-center gap-3 mt-0.5 flex-wrap">
            {p.empresa && (
              <span className="flex items-center gap-1 text-xs text-text-muted">
                <Building2 size={10} /> {p.empresa}
              </span>
            )}
            {p.ubicacion && (
              <span className="flex items-center gap-1 text-xs text-text-muted">
                <MapPin size={10} /> {p.ubicacion}
              </span>
            )}
          </div>
        </div>

        {/* Fuente badge (solo en búsqueda) */}
        {modo === 'busqueda' && (
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
            p.fuente === 'demo'   ? 'bg-bg-tertiary text-text-muted' :
            p.fuente === 'serper' ? 'bg-info/15 text-info' :
            'bg-bg-tertiary text-text-muted'
          }`}>
            {p.fuente === 'demo' ? 'Demo' : 'Google'}
          </span>
        )}

        {/* Acciones */}
        <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
          {p.linkedin_url && (
            <a
              href={p.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-7 h-7 flex items-center justify-center rounded-md bg-bg-tertiary hover:bg-[#0077b5]/20 text-text-muted hover:text-[#0077b5] transition-colors"
              title="Ver en LinkedIn"
            >
              <Briefcase size={13} />
            </a>
          )}

          <button
            onClick={onOutreach}
            className="w-7 h-7 flex items-center justify-center rounded-md bg-bg-tertiary hover:bg-accent/20 text-text-muted hover:text-accent transition-colors"
            title="Enviar mensaje"
          >
            <MessageCircle size={13} />
          </button>

          {modo === 'busqueda' && onGuardar && (
            <button
              onClick={onGuardar}
              disabled={p._guardado}
              className={`w-7 h-7 flex items-center justify-center rounded-md transition-colors ${
                p._guardado ? 'bg-success/20 text-success cursor-default' : 'bg-bg-tertiary hover:bg-success/20 text-text-muted hover:text-success'
              }`}
              title={p._guardado ? 'Guardado' : 'Guardar'}
            >
              {p._guardado ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
            </button>
          )}

          {modo === 'guardados' && onVerHistorial && (
            <button
              onClick={onVerHistorial}
              className="w-7 h-7 flex items-center justify-center rounded-md bg-bg-tertiary hover:bg-accent/20 text-text-muted hover:text-accent transition-colors"
              title="Historial de outreach"
            >
              <History size={13} />
            </button>
          )}

          {modo === 'guardados' && onEliminar && (
            <button
              onClick={onEliminar}
              className="w-7 h-7 flex items-center justify-center rounded-md bg-bg-tertiary hover:bg-error/20 text-text-muted hover:text-error transition-colors"
              title="Eliminar prospecto"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

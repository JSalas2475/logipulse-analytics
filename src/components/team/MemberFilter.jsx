import { useState } from 'react'
import { ChevronDown, X, Check } from 'lucide-react'
import { getInitials, getAvatarColor } from '../../lib/teamStorage'

/**
 * MemberFilter — barra de avatares estilo Jira para filtrar el Kanban
 * por responsable. Click en un avatar = toggle del filtro.
 *
 * - Muestra hasta MAX_VISIBLE avatares inline
 * - El resto va a un dropdown "+N"
 * - Estado activo: ring accent + opacidad full
 * - Estado inactivo (cuando hay filtros): opacidad reducida (claro contraste)
 *
 * Props:
 *   miembros       — array de usuarios { id, nombre }
 *   activeFilters  — array de user_ids actualmente filtrados
 *   onToggle       — fn(id) llamada al toggle de un miembro
 *   onClear        — fn() para limpiar todos los filtros
 */
const MAX_VISIBLE = 5

export default function MemberFilter({
  miembros      = [],
  activeFilters = [],
  onToggle,
  onClear,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  if (miembros.length === 0) return null

  const visible    = miembros.slice(0, MAX_VISIBLE)
  const overflow   = miembros.slice(MAX_VISIBLE)
  const hasFilters = activeFilters.length > 0

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-text-muted text-xs font-semibold uppercase tracking-wider">
        Filtrar
      </span>

      {/* Avatares inline (overlapping stack estilo Jira) */}
      <div className="flex items-center -space-x-2">
        {visible.map((m) => {
          const c        = getAvatarColor(m.id)
          const isActive = activeFilters.includes(m.id)
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onToggle?.(m.id)}
              title={m.nombre}
              className={`relative w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] border-2 transition-all hover:z-20 hover:scale-110 ${
                isActive
                  ? 'border-accent ring-2 ring-accent/30 z-10 shadow-md'
                  : hasFilters
                    ? 'border-bg-secondary opacity-40 hover:opacity-100'
                    : 'border-bg-secondary opacity-90 hover:opacity-100'
              }`}
              style={{ backgroundColor: c.bg, color: c.fg }}
              aria-pressed={isActive}
              aria-label={`Filtrar por ${m.nombre}`}
            >
              {getInitials(m.nombre)}
            </button>
          )
        })}

        {/* +N — abre dropdown con el resto */}
        {overflow.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className={`relative w-8 h-8 rounded-full bg-bg-tertiary text-text-secondary text-[10px] font-bold flex items-center justify-center border-2 border-bg-secondary hover:bg-accent-light hover:text-accent transition-all hover:z-20 hover:scale-110 ${
                overflow.some((m) => activeFilters.includes(m.id))
                  ? 'ring-2 ring-accent/30 z-10'
                  : ''
              }`}
              aria-label="Ver más miembros"
              aria-expanded={dropdownOpen}
            >
              +{overflow.length}
            </button>

            {dropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setDropdownOpen(false)}
                />
                <div className="absolute left-0 top-full mt-2 z-40 bg-bg-secondary border border-border rounded-xl shadow-card overflow-hidden min-w-[240px]">
                  <div className="max-h-[300px] overflow-y-auto p-1">
                    {overflow.map((m) => {
                      const c        = getAvatarColor(m.id)
                      const isActive = activeFilters.includes(m.id)
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onToggle?.(m.id)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                            isActive ? 'bg-accent-light' : 'hover:bg-bg-tertiary'
                          }`}
                        >
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0"
                            style={{ backgroundColor: c.bg, color: c.fg }}
                          >
                            {getInitials(m.nombre)}
                          </div>
                          <span className="flex-1 text-left text-text-primary truncate">
                            {m.nombre}
                          </span>
                          {isActive && (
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
        )}
      </div>

      {/* Limpiar filtros */}
      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-colors"
        >
          <X size={12} strokeWidth={2.5} />
          Limpiar ({activeFilters.length})
        </button>
      )}
    </div>
  )
}

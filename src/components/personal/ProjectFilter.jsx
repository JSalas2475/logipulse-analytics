import { GraduationCap, Briefcase, Building2, UserCircle, X } from 'lucide-react'

/**
 * ProjectFilter — filtra el Personal Kanban por proyecto (origen de la tarea).
 *
 * Proyectos derivados en runtime de cada tarea (ver `getProjectKey()`):
 *   - Capstone / NorthLine / GulfFreight / MidwestDC — proyectos operativos
 *
 * Props:
 *   projects       — array de { key, label, icon, count }
 *   activeFilters  — array de keys activos
 *   onToggle       — fn(key) toggle
 *   onClear        — fn() reset
 */
export const PROJECT_ICONS = {
  tec:              GraduationCap,
  liquid_solutions: Briefcase,
  liverpool:        Building2,
  ezorr:            UserCircle,
}

export const PROJECT_TONES = {
  tec:              { bg: 'bg-pastel-lavender', text: 'text-tone-lavender', ring: 'ring-tone-lavender' },
  liquid_solutions: { bg: 'bg-pastel-mint',     text: 'text-tone-mint',     ring: 'ring-tone-mint' },
  liverpool:        { bg: 'bg-pastel-pink',     text: 'text-tone-pink',     ring: 'ring-tone-pink' },
  ezorr:            { bg: 'bg-pastel-peach',    text: 'text-tone-peach',    ring: 'ring-tone-peach' },
}

/** Deriva la "key" del proyecto desde una tarea (orden de precedencia):
 *   1. external_source automático (Canvas / Jira) → siempre gana
 *   2. tarea.proyecto manual → override del usuario
 *   3. empresa_nombre → fallback por empresa de la sesión
 *   4. liquid_solutions → default
 */
export function getProjectKey(tarea, empresaNombre) {
  if (tarea.external_source === 'canvas') return 'tec'
  if (tarea.external_source === 'jira')   return 'liverpool'
  if (tarea.proyecto)                     return tarea.proyecto
  if (empresaNombre?.toLowerCase().includes('liverpool')) return 'liverpool'
  return 'liquid_solutions'
}

export default function ProjectFilter({
  projects      = [],
  activeFilters = [],
  onToggle,
  onClear,
}) {
  if (projects.length === 0) return null
  const hasFilters = activeFilters.length > 0

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-text-muted text-xs font-semibold uppercase tracking-wider">
        Proyecto
      </span>

      <div className="flex items-center gap-2 flex-wrap">
        {projects.map((p) => {
          const Icon       = PROJECT_ICONS[p.key] ?? Briefcase
          const tone       = PROJECT_TONES[p.key] ?? PROJECT_TONES.liquid_solutions
          const isActive   = activeFilters.includes(p.key)
          const dim        = hasFilters && !isActive
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => onToggle?.(p.key)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:-translate-y-0.5 ${
                isActive
                  ? `${tone.bg} ${tone.text} ring-2 ${tone.ring} ring-offset-2 ring-offset-bg-primary shadow-xs`
                  : dim
                    ? 'bg-bg-tertiary text-text-muted opacity-50 hover:opacity-100'
                    : 'bg-bg-tertiary text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
              }`}
            >
              <Icon size={13} strokeWidth={2.2} />
              {p.label}
              <span className="text-[10px] font-bold tabular-nums opacity-70">
                {p.count}
              </span>
            </button>
          )
        })}
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-colors"
        >
          <X size={12} strokeWidth={2.5} />
          Limpiar
        </button>
      )}
    </div>
  )
}

/**
 * Header reutilizable para secciones de dashboard.
 * Ícono en círculo NEGRO pequeño (w-8 h-8) + título.
 * Opcionalmente accion a la derecha (KPI total, botón, date picker, etc.).
 *
 * Props:
 *   icon       — componente Lucide
 *   title      — string
 *   subtitle   — string (opcional, debajo del título)
 *   action     — ReactNode (opcional, a la derecha)
 *   iconSize   — número (default 14)
 */
export default function SectionHeader({ icon: Icon, title, subtitle, action, iconSize = 14 }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
      <div className="flex items-center gap-3 min-w-0">
        {Icon && (
          <div className="w-8 h-8 rounded-full bg-text-primary flex items-center justify-center shrink-0">
            <Icon size={iconSize} className="text-bg-secondary" strokeWidth={2.4} />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-text-primary font-bold text-base truncate">{title}</h2>
          {subtitle && (
            <p className="text-text-muted text-xs mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      {action && (
        <div className="shrink-0">
          {action}
        </div>
      )}
    </div>
  )
}

/**
 * KPI bloque para usar como `action` en SectionHeader.
 * Muestra label uppercase + número grande + opcional trend chip.
 */
export function HeaderKPI({ label, value, trend, trendLabel }) {
  const trendUp     = trend > 0
  const trendDown   = trend < 0
  const trendColor  = trendUp ? 'bg-success-bg text-success'
                     : trendDown ? 'bg-error-bg text-error'
                     : 'bg-bg-tertiary text-text-muted'

  return (
    <div className="text-right">
      <p className="text-text-muted text-[10px] font-semibold uppercase tracking-widest">
        {label}
      </p>
      <div className="flex items-baseline gap-2 mt-1 justify-end">
        <p className="text-4xl font-bold text-text-primary tabular-nums leading-none">
          {value}
        </p>
        {typeof trend === 'number' && (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${trendColor}`}>
            {trendUp ? '↑' : trendDown ? '↓' : '–'}
            {trend > 0 ? '+' : ''}{trend}{trendLabel ?? '%'}
          </span>
        )}
      </div>
    </div>
  )
}

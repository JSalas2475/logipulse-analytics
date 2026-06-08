import { TrendIndicator } from './TrendIndicator'

export default function MetricTile({
  icon: Icon,
  label,
  value,
  unit,
  trend,
  trendLabel,
  loading = false,
  accent = 'sky',
}) {
  const accents = {
    sky:     'border-l-sky-500',
    emerald: 'border-l-emerald-500',
    amber:   'border-l-amber-500',
    rose:    'border-l-rose-500',
  }

  if (loading) {
    return (
      <div className="panel border-l-4 border-l-border animate-pulse">
        <div className="h-3 w-24 bg-bg-tertiary rounded mb-3" />
        <div className="h-8 w-32 bg-bg-tertiary rounded mb-2" />
        <div className="h-3 w-16 bg-bg-tertiary rounded" />
      </div>
    )
  }

  return (
    <div className={`panel border-l-4 ${accents[accent] ?? accents.sky}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted truncate">{label}</p>
          <p className="text-2xl font-bold text-text-primary mt-1 tabular-nums">
            {value}
            {unit && <span className="text-sm font-medium text-text-muted ml-1">{unit}</span>}
          </p>
          {(trend != null || trendLabel) && (
            <div className="mt-2 flex items-center gap-2">
              {trend != null && <TrendIndicator value={trend} />}
              {trendLabel && <span className="text-xs text-text-muted">{trendLabel}</span>}
            </div>
          )}
        </div>
        {Icon && (
          <div className="w-9 h-9 rounded-lg bg-bg-tertiary flex items-center justify-center shrink-0">
            <Icon size={18} className="text-accent" strokeWidth={2} />
          </div>
        )}
      </div>
    </div>
  )
}

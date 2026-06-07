import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

/**
 * KPI Card — operational metrics with decorative background circle.
 *
 * Props:
 *   icon       — componente Lucide
 *   value      — string o número (formateado externamente)
 *   label      — descripción del KPI
 *   trend      — número (% de cambio)
 *   trendLabel — texto adicional
 *   tone       — 'lavender' | 'mint' | 'yellow' | 'pink' | 'peach' | 'blue'
 *   size       — 'sm' | 'md' | 'lg' (default 'md')
 *   loading    — boolean
 */

const TONE_MAP = {
  lavender: { bg: 'bg-pastel-lavender', text: 'text-tone-lavender' },
  mint:     { bg: 'bg-pastel-mint',     text: 'text-tone-mint' },
  yellow:   { bg: 'bg-pastel-yellow',   text: 'text-tone-yellow' },
  pink:     { bg: 'bg-pastel-pink',     text: 'text-tone-pink' },
  peach:    { bg: 'bg-pastel-peach',    text: 'text-tone-peach' },
  blue:     { bg: 'bg-pastel-blue',     text: 'text-tone-blue' },
}

export default function KPICard({
  icon: Icon,
  value,
  label,
  trend,
  trendLabel,
  tone = 'lavender',
  size = 'md',
  loading = false,
}) {
  const t = TONE_MAP[tone] ?? TONE_MAP.lavender

  if (loading) {
    return (
      <div className="card animate-pulse">
        <div className="h-10 w-10 rounded-full bg-bg-tertiary mb-4" />
        <div className="h-8 w-28 rounded-lg bg-bg-tertiary mb-2" />
        <div className="h-4 w-32 rounded bg-bg-tertiary" />
      </div>
    )
  }

  // Tendencia
  let TrendIcon = Minus
  let trendColor = 'text-text-muted'
  if (trend > 0) { TrendIcon = TrendingUp;   trendColor = 'text-success' }
  if (trend < 0) { TrendIcon = TrendingDown; trendColor = 'text-error' }

  const valueSize = size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-2xl' : 'text-3xl'

  return (
    <div className="kpi-card group">
      {/* Decorative background circle */}
      <div
        className={`kpi-circle ${t.bg}`}
        style={{
          width:  '180px',
          height: '180px',
          top:    '-60px',
          right:  '-60px',
        }}
      />

      <div className="relative z-10">
        {/* Ícono con fondo tonal */}
        {Icon && (
          <div className={`inline-flex items-center justify-center w-11 h-11 rounded-full ${t.bg} mb-4`}>
            <Icon size={20} className={t.text} strokeWidth={2.2} />
          </div>
        )}

        {/* Label above value */}
        <p className="text-text-muted text-xs font-medium uppercase tracking-wider mb-1">
          {label}
        </p>

        {/* Valor principal */}
        <p className={`${valueSize} font-bold text-text-primary tracking-tight leading-none`}>
          {value}
        </p>

        {/* Tendencia */}
        {trend !== undefined && (
          <div className={`flex items-center gap-1.5 mt-3 text-xs font-semibold ${trendColor}`}>
            <TrendIcon size={14} strokeWidth={2.5} />
            <span>
              {trend > 0 ? '+' : ''}{trend}%
            </span>
            {trendLabel && <span className="text-text-muted font-normal">{trendLabel}</span>}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Barra de progreso animada.
 * Props:
 *   value  — número de 0 a 100
 *   label  — texto descriptivo (opcional)
 *   color  — 'accent' | 'success' | 'warning' | 'error' (default: 'accent')
 *   size   — 'sm' | 'md' | 'lg' (default: 'md')
 *   showValue — boolean, muestra el porcentaje (default: true)
 */

const COLOR_CLASSES = {
  accent:  'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  error:   'bg-error',
}

const SIZE_CLASSES = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
}

export default function ProgressBar({
  value = 0,
  label,
  color = 'accent',
  size = 'md',
  showValue = true,
}) {
  // Asegurar que el valor esté entre 0 y 100
  const pct = Math.max(0, Math.min(100, value))

  return (
    <div className="w-full">
      {/* Fila superior: label y porcentaje */}
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && <span className="text-xs text-text-secondary font-medium">{label}</span>}
          {showValue && (
            <span className="text-xs text-text-muted font-semibold tabular-nums">{pct}%</span>
          )}
        </div>
      )}

      {/* Track */}
      <div className={`w-full bg-bg-tertiary rounded-full overflow-hidden ${SIZE_CLASSES[size] ?? SIZE_CLASSES.md}`}>
        {/* Fill animado */}
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          className={`h-full rounded-full transition-all duration-500 ease-out ${COLOR_CLASSES[color] ?? COLOR_CLASSES.accent}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

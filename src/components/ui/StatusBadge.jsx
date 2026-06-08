const VARIANTS = {
  success: 'bg-success-bg text-success border-success/30',
  warning: 'bg-warning-bg text-warning border-warning/30',
  error:   'bg-error-bg text-error border-error/30',
  info:    'bg-info-bg text-info border-info/30',
  neutral: 'bg-bg-tertiary text-text-secondary border-border',
}

export default function StatusBadge({ children, variant = 'neutral', dot = false }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold border ${VARIANTS[variant] ?? VARIANTS.neutral}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${variant === 'success' ? 'bg-success' : variant === 'error' ? 'bg-error' : variant === 'warning' ? 'bg-warning' : 'bg-info'}`} />}
      {children}
    </span>
  )
}

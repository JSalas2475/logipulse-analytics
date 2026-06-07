/**
 * Badge / Pill — pastel chips for status and category labels.
 * Props:
 *   label   — texto
 *   variant — 'success' | 'error' | 'warning' | 'info' | 'default' | 'accent'
 *             | 'lavender' | 'mint' | 'yellow' | 'pink' | 'peach' | 'blue'
 *   size    — 'sm' | 'md' (default: 'sm')
 *   icon    — componente Lucide opcional al inicio
 */

const VARIANT_CLASSES = {
  // Variantes semánticas
  success:  'bg-success-bg text-success',
  error:    'bg-error-bg text-error',
  warning:  'bg-warning-bg text-warning',
  info:     'bg-info-bg text-info',
  default:  'bg-bg-tertiary text-text-secondary',
  accent:   'bg-accent-light text-accent-text',
  // Variantes pastel (alineadas con KPICard tones)
  lavender: 'chip-lavender',
  mint:     'chip-mint',
  yellow:   'chip-yellow',
  pink:     'chip-pink',
  peach:    'chip-peach',
  blue:     'chip-blue',
}

export default function Badge({ label, variant = 'default', size = 'sm', icon: Icon }) {
  const sizeClass = size === 'md'
    ? 'px-3.5 py-1 text-sm'
    : 'px-3 py-0.5 text-xs'

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 font-medium rounded-full
        ${sizeClass}
        ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.default}
      `}
    >
      {Icon && <Icon size={12} strokeWidth={2.5} />}
      {label}
    </span>
  )
}

/**
 * Logo de empresa con fallback a avatar de iniciales.
 * Si no hay logo, genera un avatar colorido con las iniciales del nombre.
 *
 * Props:
 *   src       — URL del logo (opcional)
 *   name      — nombre de la empresa (para initials y alt)
 *   size      — 'sm' | 'md' | 'lg' | 'xl' (default: 'md')
 *   rounded   — boolean, aplica rounded-full (default: false = rounded-md)
 *   className — clases adicionales
 */

// Paleta de colores para avatars de iniciales (determinista por nombre)
const AVATAR_COLORS = [
  ['#6366f1', '#eef0ff'],  // indigo
  ['#ec4899', '#fdf2f8'],  // pink
  ['#14b8a6', '#f0fdfa'],  // teal
  ['#f59e0b', '#fffbeb'],  // amber
  ['#22c55e', '#f0fdf4'],  // green
  ['#3b82f6', '#eff6ff'],  // blue
  ['#8b5cf6', '#f5f3ff'],  // violet
  ['#ef4444', '#fef2f2'],  // red
]

function getInitials(name = '') {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('')
}

function getColorByName(name = '') {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffffffff
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

const SIZE_CLASSES = {
  sm:  'w-7 h-7 text-xs',
  md:  'w-9 h-9 text-sm',
  lg:  'w-12 h-12 text-base',
  xl:  'w-16 h-16 text-xl',
}

export default function CompanyLogo({
  src,
  name = '',
  size = 'md',
  rounded = false,
  className = '',
}) {
  const initials   = getInitials(name)
  const [bg, fg]   = getColorByName(name)
  const sizeClass  = SIZE_CLASSES[size] ?? SIZE_CLASSES.md
  const shapeClass = rounded ? 'rounded-full' : 'rounded-md'

  if (src) {
    return (
      <img
        src={src}
        alt={`Logo de ${name}`}
        className={`${sizeClass} ${shapeClass} object-contain ${className}`}
      />
    )
  }

  return (
    <div
      className={`${sizeClass} ${shapeClass} flex items-center justify-center font-bold shrink-0 ${className}`}
      style={{ backgroundColor: bg, color: fg }}
      aria-label={`Iniciales de ${name}`}
    >
      {initials || '?'}
    </div>
  )
}

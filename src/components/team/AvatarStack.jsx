import { getInitials, getAvatarColor } from '../../lib/teamStorage'

/**
 * AvatarStack — pila de avatares circulares overlapping con "+N" si exceden el max.
 *
 * Props:
 *   miembros — array de usuarios visibles ({id, nombre})
 *   max      — cantidad a mostrar antes de colapsar al "+N" (default 3)
 *   size     — 'sm' (28px) | 'md' (32px) | 'lg' (40px)
 */
const SIZE_CLASSES = {
  sm: { box: 'w-7 h-7',  text: 'text-[10px]', overlap: '-ml-2',   ring: 'ring-2' },
  md: { box: 'w-8 h-8',  text: 'text-[11px]', overlap: '-ml-2.5', ring: 'ring-2' },
  lg: { box: 'w-10 h-10', text: 'text-sm',    overlap: '-ml-3',   ring: 'ring-2' },
}

export default function AvatarStack({ miembros = [], max = 3, size = 'md' }) {
  const s = SIZE_CLASSES[size] ?? SIZE_CLASSES.md

  if (!miembros || miembros.length === 0) {
    return (
      <div
        className={`${s.box} rounded-full bg-bg-tertiary flex items-center justify-center text-text-muted ${s.text} font-medium`}
        title="Sin asignar"
      >
        ?
      </div>
    )
  }

  const visibles    = miembros.slice(0, max)
  const restantes   = miembros.length - visibles.length

  return (
    <div className="flex items-center">
      {visibles.map((m, i) => {
        const c = getAvatarColor(m.id)
        return (
          <div
            key={m.id}
            className={`
              ${s.box} rounded-full flex items-center justify-center font-bold ${s.text} shrink-0
              ${i > 0 ? s.overlap : ''} ${s.ring} ring-bg-secondary
            `}
            style={{ backgroundColor: c.bg, color: c.fg, zIndex: visibles.length - i }}
            title={m.nombre}
          >
            {getInitials(m.nombre)}
          </div>
        )
      })}
      {restantes > 0 && (
        <div
          className={`
            ${s.box} rounded-full flex items-center justify-center font-bold ${s.text} shrink-0
            ${s.overlap} ${s.ring} ring-bg-secondary
            bg-bg-tertiary text-text-secondary
          `}
          style={{ zIndex: 0 }}
          title={`+${restantes} más`}
        >
          +{restantes}
        </div>
      )}
    </div>
  )
}

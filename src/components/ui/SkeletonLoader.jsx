/**
 * Skeleton loader con efecto shimmer.
 * Props:
 *   lines   — número de líneas (default: 3)
 *   card    — boolean, agrega fondo de card (default: false)
 *   avatar  — boolean, agrega circle de avatar al inicio (default: false)
 */
export default function SkeletonLoader({ lines = 3, card = false, avatar = false }) {
  return (
    <div className={card ? 'card' : ''}>
      <div className="flex gap-3">
        {/* Avatar circular opcional */}
        {avatar && (
          <div className="w-10 h-10 rounded-full bg-bg-tertiary shrink-0 overflow-hidden relative">
            <ShimmerOverlay />
          </div>
        )}

        {/* Líneas de texto */}
        <div className="flex-1 space-y-3">
          {Array.from({ length: lines }).map((_, i) => (
            <div
              key={i}
              className="relative overflow-hidden rounded bg-bg-tertiary"
              style={{
                height: '14px',
                // Líneas de diferente ancho para simular texto real
                width: i === lines - 1 ? '60%' : i === 0 ? '85%' : '100%',
              }}
            >
              <ShimmerOverlay />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* Overlay con gradiente animado de shimmer */
function ShimmerOverlay() {
  return (
    <div
      className="absolute inset-0 animate-shimmer"
      style={{
        background:
          'linear-gradient(90deg, transparent 0%, var(--color-bg-elevated) 50%, transparent 100%)',
        backgroundSize: '400px 100%',
      }}
    />
  )
}

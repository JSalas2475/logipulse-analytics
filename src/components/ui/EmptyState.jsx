import { PackageOpen } from 'lucide-react'

/**
 * Estado vacío genérico.
 * Props:
 *   icon        — componente Lucide (default: PackageOpen)
 *   title       — título principal
 *   description — texto secundario
 *   ctaLabel    — texto del botón CTA (opcional)
 *   onCta       — función al hacer click en el CTA
 */
export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Sin resultados',
  description = 'No hay datos para mostrar en este momento.',
  ctaLabel,
  onCta,
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      {/* Ícono con fondo circular pastel */}
      <div className="relative flex items-center justify-center w-20 h-20 mb-5">
        <div className="absolute inset-0 rounded-full bg-pastel-lavender animate-pulse-soft" />
        <Icon size={32} className="relative text-tone-lavender" strokeWidth={1.5} />
      </div>

      {/* Textos */}
      <h3 className="text-text-primary font-bold text-lg mb-2">{title}</h3>
      <p className="text-text-muted text-sm max-w-xs leading-relaxed">{description}</p>

      {/* CTA opcional */}
      {ctaLabel && onCta && (
        <button onClick={onCta} className="btn-primary mt-7">
          {ctaLabel}
        </button>
      )}
    </div>
  )
}

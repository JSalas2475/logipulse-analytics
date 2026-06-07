import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'

/**
 * Stepper horizontal con transiciones Framer Motion entre pasos.
 * Props:
 *   steps       — array de strings (etiquetas)
 *   currentStep — índice del paso activo (0-based)
 *   onStepClick — función(index) al hacer click en un paso completado
 *   content     — ReactNode del paso activo (opcional, renderizado debajo)
 */
export default function Stepper({ steps = [], currentStep = 0, onStepClick, content }) {
  return (
    <div className="w-full">
      {/* Indicadores de pasos */}
      <nav aria-label="Pasos" className="flex items-center w-full">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep
          const isActive    = idx === currentStep
          const isLast      = idx === steps.length - 1

          return (
            <div key={idx} className="flex items-center flex-1 min-w-0">
              {/* Círculo */}
              <button
                type="button"
                onClick={() => onStepClick?.(idx)}
                disabled={false}
                aria-current={isActive ? 'step' : undefined}
                className={`
                  flex items-center justify-center w-9 h-9 rounded-full text-xs font-bold
                  shrink-0 transition-all duration-200
                  ${isCompleted
                    ? 'bg-accent text-white cursor-pointer hover:bg-accent-hover shadow-xs'
                    : isActive
                      ? 'bg-pastel-lavender text-tone-lavender ring-4 ring-accent/20 cursor-default'
                      : 'bg-bg-tertiary text-text-muted cursor-default'
                  }
                `}
              >
                {isCompleted ? <Check size={14} strokeWidth={3} /> : idx + 1}
              </button>

              {/* Etiqueta */}
              <span
                className={`
                  ml-2 text-xs font-medium truncate
                  ${isActive ? 'text-text-primary' : isCompleted ? 'text-text-secondary' : 'text-text-muted'}
                `}
              >
                {step}
              </span>

              {/* Línea conectora */}
              {!isLast && (
                <div className="flex-1 mx-3 h-0.5 bg-border rounded-full min-w-[12px] overflow-hidden">
                  {isCompleted && <div className="h-full bg-accent" />}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Contenido del paso activo con transición lateral */}
      {content !== undefined && (
        <div className="mt-6 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {content}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

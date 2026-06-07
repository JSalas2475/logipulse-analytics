import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

/**
 * Modal genérico reutilizable con animaciones Framer Motion.
 * Props:
 *   open      — boolean, controla visibilidad
 *   onClose   — función para cerrar
 *   title     — string (opcional)
 *   children  — contenido
 *   size      — 'sm' | 'md' | 'lg' | 'xl' (default: 'md')
 *   hideClose — boolean (oculta el botón X)
 */
export default function Modal({
  open,
  onClose,
  title,
  children,
  size = 'md',
  hideClose = false,
}) {
  // Cerrar con tecla ESC
  useEffect(() => {
    if (!open) return
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  // Bloquear scroll del body mientras el modal está abierto
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const SIZE_CLASSES = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 backdrop-blur-md p-4"
          aria-modal="true"
          role="dialog"
          aria-label={title ?? 'Modal'}
        >
          <motion.div
            key="modal-content"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`
              relative w-full ${SIZE_CLASSES[size] ?? SIZE_CLASSES.md}
              bg-bg-secondary border border-border rounded-2xl shadow-modal
              flex flex-col max-h-[90vh]
            `}
          >
            {/* Header — sticky, no scroll */}
            {(title || !hideClose) && (
              <div className="flex items-center justify-between px-6 py-5 border-b border-border shrink-0">
                {title && (
                  <h2 className="text-text-primary font-bold text-lg">{title}</h2>
                )}
                {!hideClose && (
                  <button
                    onClick={onClose}
                    className="ml-auto w-9 h-9 flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-tertiary rounded-full transition-all"
                    aria-label="Cerrar modal"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            )}

            {/* Contenido — scroll interno cuando excede 90vh */}
            <div className="px-6 py-6 overflow-y-auto flex-1 min-h-0">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

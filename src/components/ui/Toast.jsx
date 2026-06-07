import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'

/* ── Contexto del sistema de toasts ── */
const ToastContext = createContext(null)

const VARIANT_STYLES = {
  success: {
    icon: CheckCircle,
    bar:  'bg-success',
    text: 'text-success',
    bg:   'bg-success/10 border-success/30',
  },
  error: {
    icon: XCircle,
    bar:  'bg-error',
    text: 'text-error',
    bg:   'bg-error/10 border-error/30',
  },
  warning: {
    icon: AlertTriangle,
    bar:  'bg-warning',
    text: 'text-warning',
    bg:   'bg-warning/10 border-warning/30',
  },
  info: {
    icon: Info,
    bar:  'bg-info',
    text: 'text-info',
    bg:   'bg-info/10 border-info/30',
  },
}

/* ── Componente de un toast individual ── */
function ToastItem({ id, message, variant = 'info', onRemove }) {
  const timerRef = useRef(null)
  const style    = VARIANT_STYLES[variant] ?? VARIANT_STYLES.info
  const Icon     = style.icon

  useEffect(() => {
    timerRef.current = setTimeout(() => onRemove(id), 4000)
    return () => clearTimeout(timerRef.current)
  }, [id, onRemove])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 64 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 64 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`
        relative flex items-start gap-3 pl-5 pr-4 py-3.5 rounded-2xl border shadow-card
        text-text-primary text-sm max-w-sm w-full overflow-hidden
        ${style.bg}
      `}
    >
      {/* Barra lateral de color */}
      <span className={`absolute left-0 top-0 bottom-0 w-1 ${style.bar}`} />

      {/* Icono */}
      <Icon size={18} className={`mt-0.5 shrink-0 ${style.text}`} />

      {/* Mensaje */}
      <span className="flex-1 leading-snug">{message}</span>

      {/* Botón cerrar */}
      <button
        onClick={() => onRemove(id)}
        className="text-text-muted hover:text-text-primary transition-colors mt-0.5"
        aria-label="Cerrar notificación"
      >
        <X size={14} />
      </button>
    </motion.div>
  )
}

/* ── Contenedor de toasts (esquina inferior derecha) ── */
function ToastContainer({ toasts, removeToast }) {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem {...t} onRemove={removeToast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/* ── Provider ── */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, variant = 'info') => {
    const id = crypto.randomUUID()
    setToasts(prev => [...prev, { id, message, variant }])
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error:   (msg) => addToast(msg, 'error'),
    warning: (msg) => addToast(msg, 'warning'),
    info:    (msg) => addToast(msg, 'info'),
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  )
}

/**
 * Hook para disparar toasts desde cualquier componente.
 * Uso: const toast = useToast(); toast.success('Guardado')
 */
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>')
  return ctx
}

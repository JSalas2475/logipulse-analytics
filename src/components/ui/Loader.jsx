/**
 * Loader — loaders de marca con fade-in/out smooth.
 *
 * Exporta 2 variantes:
 *   - <ClassicLoader />  → spinner circular blanco (10x10) — versión simple
 *   - <BrandedLoader visible={bool} /> → pantalla completa con AILoader.
 *
 * `BrandedLoader` siempre arranca en opacity:0 y anima a opacity:1 al montar
 * (fade-in). Pasando `visible={false}` se puede animar a opacity:0 (fade-out)
 * antes de desmontar — útil en Login.jsx para coordinar la transición a /dashboard.
 *
 * Se usa en `router/guards.jsx` durante la carga inicial de auth y en
 * `Login.jsx` durante la transición post-sign-in.
 */
import { motion } from 'framer-motion'
import AILoader from './AILoader'

/** Spinner clásico — borde blanco con la parte superior transparente girando */
export function ClassicLoader({ className = '' }) {
  return (
    <div
      role="status"
      aria-label="Cargando"
      className={`border-white flex h-10 w-10 animate-spin items-center justify-center rounded-full border-4 border-t-transparent ${className}`}
    />
  )
}

/**
 * Pantalla completa con el AILoader centrado.
 * - Al montar siempre hace fade-in desde opacity:0 → 1 (500ms).
 * - Si `visible` cambia a false, hace fade-out a opacity:0 (500ms).
 *   Quien lo use debe esperar 500ms antes de desmontar para que el fade-out termine.
 */
const DEFAULT_MESSAGE = 'LogiPulse Analytics'

export function BrandedLoader({ message = DEFAULT_MESSAGE, visible = true }) {
  return (
    <motion.div
      role="status"
      aria-label="Cargando LogiPulse"
      initial={{ opacity: visible ? 1 : 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
    >
      <AILoader />
      {message && (
        <p className="text-white/60 text-sm mt-6 tracking-wide">{message}</p>
      )}
    </motion.div>
  )
}

export default ClassicLoader

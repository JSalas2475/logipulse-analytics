import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Orb from '../components/backgrounds/Orb'
import GradientText from '../components/ui/GradientText'
import { BrandedLoader } from '../components/ui/Loader'

// Tiempo mínimo que dura la pantalla de carga después de un login exitoso,
// para que la animación sea parte de la experiencia (aunque auth resuelva en ms).
const POST_LOGIN_LOADER_MS = 3500

const BRAND_GRADIENT = ['#0EA5E9', '#10B981', '#0B1220', '#10B981', '#0EA5E9']

const TAGLINE_SUFFIXES = [
  'Analytics',
  'for freight',
  'in transit',
  'on demand',
  'live data',
]
const ROTATE_MS = 5000

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  // Vista actual: 'welcome' | 'form'
  const [view, setView] = useState('welcome')

  // Índice del tagline rotante (solo visible en welcome)
  const [taglineIdx, setTaglineIdx] = useState(0)

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  // Cuando es true, toma el screen completo con el BrandedLoader. Se activa
  // después de un login exitoso y se mantiene hasta navegar al dashboard.
  const [transitioning, setTransitioning] = useState(false)
  // Controla el fade del loader: true = visible (opacity 1), false = fading out (opacity 0).
  const [loaderVisible, setLoaderVisible] = useState(false)

  // Rota el sufijo del título mientras estés en la welcome view.
  useEffect(() => {
    if (view !== 'welcome') return
    const id = setInterval(
      () => setTaglineIdx((i) => (i + 1) % TAGLINE_SUFFIXES.length),
      ROTATE_MS,
    )
    return () => clearInterval(id)
  }, [view])

  // En esta pantalla forzamos un look único independiente del tema del usuario.
  // El body se hace negro para que se vea el Orb (WebGL).
  useEffect(() => {
    const prevBg    = document.body.style.background
    const prevImage = document.body.style.backgroundImage
    document.body.style.background      = '#000000'
    document.body.style.backgroundImage = 'none'
    return () => {
      document.body.style.background      = prevBg
      document.body.style.backgroundImage = prevImage
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Ingresa tu correo y contraseña.')
      return
    }

    setLoading(true)
    const result = await login(email.trim(), password.trim())

    if (result.ok) {
      // Timeline de la transición post-sign-in:
      //   0ms          → BrandedLoader monta (initial opacity 0)
      //   ~50ms        → fade-in arranca → opacity 1 (500ms duration)
      //   POST_LOGIN_LOADER_MS - 500ms → fade-out arranca → opacity 0 (500ms duration)
      //   POST_LOGIN_LOADER_MS         → navigate al dashboard (loader ya desvanecido)
      setTransitioning(true)
      // pequeño delay para que React commit del initial:0 antes de animar a 1
      setTimeout(() => setLoaderVisible(true), 50)
      setTimeout(() => setLoaderVisible(false), POST_LOGIN_LOADER_MS - 500)
      setTimeout(
        () => navigate('/dashboard', { replace: true }),
        POST_LOGIN_LOADER_MS,
      )
    } else {
      setLoading(false)
      setError(result.error ?? 'Credenciales incorrectas.')
    }
  }

  // Si estamos transicionando al dashboard, render-eamos solo el loader.
  // El prop `visible` controla el fade-in/out (ver timeline arriba).
  if (transitioning) {
    return <BrandedLoader visible={loaderVisible} />
  }

  // ────────────────────────────────────────────────────────────
  // Vista WELCOME — pantalla inicial sobre el Orb (sin glass card)
  // ────────────────────────────────────────────────────────────
  const WelcomeView = (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16, scale: 0.98 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-2xl z-10 flex flex-col items-center text-center px-6"
    >
      <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold text-white tracking-tight drop-shadow-2xl leading-tight
                     inline-flex items-baseline gap-x-4 sm:gap-x-5">
        <span>LogiPulse</span>
        <span className="relative whitespace-nowrap text-left">
          <span className="invisible">Analytics</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={taglineIdx}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0,  scale: 1    }}
              exit={{    opacity: 0, y: -14, scale: 0.96 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-0 top-0 whitespace-nowrap"
            >
              <GradientText
                colors={BRAND_GRADIENT}
                animationSpeed={4}
              >
                {TAGLINE_SUFFIXES[taglineIdx]}
              </GradientText>
            </motion.span>
          </AnimatePresence>
        </span>
      </h1>

      {/* Subtitle cinemático */}
      <p className="text-white/70 text-sm sm:text-base mt-6 max-w-md drop-shadow-md">
        Supply Chain BI & Operations Hub.
      </p>

      <button
        type="button"
        onClick={() => setView('form')}
        className="mt-9 inline-flex items-center px-6 py-2.5 rounded-full
                   bg-white/10 hover:bg-white/15 border border-white/25 hover:border-white/40
                   backdrop-blur-md text-white text-xs font-semibold tracking-wider
                   transition-all hover:-translate-y-0.5 shadow-xl"
      >
        UNLOCK
      </button>
    </motion.div>
  )

  // ────────────────────────────────────────────────────────────
  // Vista FORM — card estilo shadcn: header (logo + título) +
  // content (inputs + remember + submit) + footer con border-t
  // ────────────────────────────────────────────────────────────
  const FormView = (
    <motion.div
      key="form"
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.98 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-sm z-10"
    >
      <div
        className="rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
        style={{
          background: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        {/* Card Header — logo blanco + título + subtítulo (centrado) */}
        <div className="flex flex-col items-center text-center px-8 pt-7 pb-5 space-y-2">
          <img
            src="/favicon-dark.svg"
            alt="LogiPulse Analytics"
            className="w-12 h-12 object-contain mb-1"
          />
          <h2 className="text-2xl font-semibold text-white">
            Sign in to LogiPulse
          </h2>
          <p className="text-white/60 text-sm">
            Welcome back! Please enter your details.
          </p>
        </div>

        {/* Card Content — form */}
        <div className="px-8 pb-6 space-y-5">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-4 py-2.5 rounded-lg bg-red-500/15 border border-red-500/40 text-red-300 text-sm font-medium"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-white/80 text-sm font-medium">
                Email address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setError('') }}
                autoComplete="email"
                disabled={loading}
                autoFocus
                className="w-full h-10 px-3 rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-white/40 text-sm outline-none
                           focus:bg-white/15 focus:border-white/40 focus:ring-2 focus:ring-white/10 transition-all backdrop-blur-md"
              />
            </div>

            {/* Password con "Reset password" link */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-white/80 text-sm font-medium">
                  Password
                </label>
                <button
                  type="button"
                  className="text-xs text-white/60 hover:text-white transition-colors"
                  onClick={(e) => e.preventDefault()}
                >
                  Reset password
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError('') }}
                  autoComplete="current-password"
                  disabled={loading}
                  className="w-full h-10 px-3 pr-10 rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-white/40 text-sm outline-none
                             focus:bg-white/15 focus:border-white/40 focus:ring-2 focus:ring-white/10 transition-all backdrop-blur-md"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-0 top-0 h-full w-10 flex items-center justify-center text-white/60 hover:text-white transition-colors"
                  tabIndex={-1}
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                id="remember"
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded accent-white cursor-pointer"
              />
              <span className="text-sm text-white/70">Remember me</span>
            </label>

            {/* Sign in — botón blanco */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 mt-2 rounded-lg font-semibold text-sm transition-all
                         bg-white text-black hover:bg-white/90 active:translate-y-0
                         disabled:opacity-50 disabled:cursor-not-allowed shadow-lg
                         flex items-center justify-center"
            >
              {loading
                ? <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                : 'Sign in'
              }
            </button>

            {/* Sign up — botón negro, debajo del Sign in */}
            <button
              type="button"
              onClick={(e) => e.preventDefault()}
              className="w-full h-10 rounded-lg font-semibold text-sm transition-all
                         bg-black text-white border border-white/20 hover:bg-white/5 hover:border-white/40
                         flex items-center justify-center"
            >
              Sign up
            </button>
          </form>
        </div>

        {/* Card Footer — botón Back */}
        <div className="flex items-center justify-center border-t border-white/10 py-3 px-8">
          <button
            type="button"
            onClick={() => { setView('welcome'); setError('') }}
            className="text-white/60 hover:text-white text-sm transition-colors"
          >
            ← Back
          </button>
        </div>
      </div>
    </motion.div>
  )

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden">
      {/* Background WebGL animado (React Bits — Orb).
          Wrapper a 100% del viewport + contenedor interno a 115% para
          que el orbe se vea ligeramente más grande sin desbordar. */}
      <div className="fixed inset-0 -z-10 overflow-hidden" style={{ background: '#000000' }}>
        <div className="absolute" style={{ width: '115%', height: '115%', left: '-7.5%', top: '-7.5%' }}>
          <Orb
            hue={0}
            hoverIntensity={0.5}
            rotateOnHover
            forceHoverState={false}
            backgroundColor="#000000"
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === 'welcome' ? WelcomeView : FormView}
      </AnimatePresence>

    </div>
  )
}

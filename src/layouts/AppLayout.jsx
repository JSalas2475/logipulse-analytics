import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, Sun, Moon, LogOut, Bell, Home, Sparkles, Settings, Brain, Plug, ChevronRight } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { getModulesForSession, MODULES } from '../config/modules'
import CompanyLogo from '../components/ui/CompanyLogo'
import Modal from '../components/ui/Modal'

const APP_VERSION = import.meta.env.VITE_APP_VERSION ?? '1.0.0-beta'

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
}

/**
 * NavRailItem — ícono del sidebar compact dentro de la pill blanca.
 * Estado activo: círculo negro sólido con ícono blanco.
 * Estado inactivo: ícono gris (uniforme, sin color por módulo).
 * Hover: fondo sutil tertiary.
 */
function NavRailItem({ to, icon: Icon, label, onClick, badge, end = false }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      end={end}
      className="group relative flex items-center justify-center"
      title={label}
    >
      {({ isActive }) => (
        <>
          <span
            className={`
              w-10 h-10 rounded-full flex items-center justify-center
              transition-all duration-200 cursor-pointer
              ${isActive
                ? 'bg-text-primary shadow-xs'
                : 'hover:bg-bg-tertiary'
              }
            `}
          >
            <Icon
              size={17}
              strokeWidth={2.2}
              className={isActive ? 'text-bg-secondary' : 'text-text-secondary group-hover:text-text-primary'}
            />
          </span>

          {/* Indicador de notificación */}
          {badge && (
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-error border-2 border-bg-secondary" />
          )}

          {/* Tooltip al hover */}
          <span
            className="
              absolute left-full ml-4 px-3 py-1.5 rounded-full
              bg-text-primary text-bg-secondary text-xs font-semibold whitespace-nowrap
              opacity-0 group-hover:opacity-100 pointer-events-none
              transition-opacity duration-150
              shadow-card z-50
            "
          >
            {label}
          </span>
        </>
      )}
    </NavLink>
  )
}

/**
 * Devuelve hasta 2 iniciales del nombre completo.
 * "Maria Lopez" → "ML"
 * "Maria"       → "MA"
 * ""                  → "?"
 */
function getInitials(name) {
  if (!name || typeof name !== 'string') return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

// Atajos del Settings modal — accesibles solo a usuarios autenticados
const SETTINGS_LINKS = [
  { path: '/ia',            icon: Brain, label: 'LogiPulse AI',   description: 'Contexto de IA para análisis logístico',        tone: 'pastel-lavender', iconTone: 'tone-lavender' },
  { path: '/integraciones', icon: Plug,  label: 'Integraciones',  description: 'Conecta TMS, WMS y fuentes de datos',           tone: 'pastel-mint',     iconTone: 'tone-mint' },
  { path: '/config',        icon: Settings, label: 'Preferencias', description: 'Tema, perfil y opciones de cuenta',            tone: 'pastel-yellow',   iconTone: 'tone-yellow' },
]

export default function AppLayout() {
  const { theme, toggleTheme, setLight, setDark } = useTheme()
  const { session, logout }    = useAuth()
  const navigate               = useNavigate()
  const location               = useLocation()
  const [mobileOpen, setMobileOpen]   = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const modules = getModulesForSession(session)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">

      {/* ── Overlay móvil ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-20 bg-black/40 backdrop-blur-md md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════
          SIDEBAR — Logo arriba + pill larga
      ══════════════════════════════════ */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-30 w-20 flex flex-col items-center
          pb-4 px-3
          transition-transform duration-300
          md:static md:translate-x-0
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Close mobile */}
        <button
          onClick={() => setMobileOpen(false)}
          className="md:hidden self-end mb-2 w-9 h-9 flex items-center justify-center rounded-full text-text-secondary hover:bg-bg-tertiary"
          aria-label="Cerrar menú"
        >
          <X size={18} />
        </button>

        {/* ── Logo arriba — contraste invertido vs el tema ──
            Light theme: círculo negro + logo blanco (usa logo_dark)
            Dark theme:  círculo blanco + logo negro (usa logo_light)
        ── */}
        <div className="h-20 flex items-center justify-center shrink-0">
          <div className="w-10 h-10 rounded-full bg-text-primary shadow-xs flex items-center justify-center overflow-hidden">
            {session?.logo_light || session?.logo_dark ? (
              <img
                src={theme === 'dark' ? (session?.logo_light ?? session?.logo_dark) : (session?.logo_dark ?? session?.logo_light)}
                alt={`Logo de ${session?.empresa_nombre ?? 'empresa'}`}
                className="w-7 h-7 object-contain"
              />
            ) : (
              <Sparkles size={16} className="text-bg-secondary" strokeWidth={2.2} />
            )}
          </div>
        </div>

        {/* ── PILL BLANCA — con margin vertical para no llegar a los bordes ── */}
        <div className="flex-1 my-3 flex flex-col items-center gap-2 px-2.5 py-5 rounded-full bg-bg-secondary border border-border shadow-card">

          {/* Home (siempre al principio) */}
          <NavRailItem
            to={session?.rol === 'superadmin' ? '/admin/empresas' : '/dashboard'}
            icon={Home}
            label="Inicio"
            onClick={() => setMobileOpen(false)}
            end
          />

          {/* Navegación */}
          <nav className="flex flex-col items-center gap-2">
            {modules
              .filter(m => m.id !== 'dashboard')
              .map((mod) => (
                <NavRailItem
                  key={mod.id}
                  to={mod.path}
                  icon={mod.icon}
                  label={mod.label}
                  onClick={() => setMobileOpen(false)}
                />
              ))}
          </nav>

          {/* Espacio flexible — empuja theme toggle al fondo */}
          <div className="flex-1" />

          {/* Sol — Light theme */}
          <button
            onClick={setLight}
            className={`
              group relative w-10 h-10 rounded-full flex items-center justify-center transition-all
              ${theme === 'light' ? 'bg-pastel-lavender' : 'hover:bg-bg-tertiary'}
            `}
            title="Modo claro"
            aria-pressed={theme === 'light'}
          >
            <Sun
              size={16}
              strokeWidth={2.2}
              className={theme === 'light' ? 'text-tone-lavender' : 'text-text-secondary'}
            />
            <span className="absolute left-full ml-4 px-3 py-1.5 rounded-full bg-text-primary text-bg-secondary text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-card z-50">
              Modo claro
            </span>
          </button>

          {/* Luna — Dark theme */}
          <button
            onClick={setDark}
            className={`
              group relative w-10 h-10 rounded-full flex items-center justify-center transition-all
              ${theme === 'dark' ? 'bg-pastel-lavender' : 'hover:bg-bg-tertiary'}
            `}
            title="Modo oscuro"
            aria-pressed={theme === 'dark'}
          >
            <Moon
              size={16}
              strokeWidth={2.2}
              className={theme === 'dark' ? 'text-tone-lavender' : 'text-text-secondary'}
            />
            <span className="absolute left-full ml-4 px-3 py-1.5 rounded-full bg-text-primary text-bg-secondary text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-card z-50">
              Modo oscuro
            </span>
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="group relative w-10 h-10 rounded-full hover:bg-error-bg flex items-center justify-center transition-all"
            title="Cerrar sesión"
          >
            <LogOut size={15} className="text-error" strokeWidth={2.2} />
            <span className="absolute left-full ml-4 px-3 py-1.5 rounded-full bg-text-primary text-bg-secondary text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-card z-50">
              Cerrar sesión
            </span>
          </button>
        </div>
      </aside>

      {/* ══════════════════════════════════
          ÁREA DE CONTENIDO PRINCIPAL
      ══════════════════════════════════ */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar — alineado con el padding del contenido (p-6 lg:p-8) */}
        <header className="flex items-center h-20 px-6 lg:px-8 shrink-0 gap-3 md:gap-4">
          {/* Hamburger — solo mobile */}
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-full bg-bg-secondary border border-border text-text-secondary hover:text-text-primary transition-all"
            aria-label="Abrir menú"
          >
            <Menu size={18} />
          </button>

          {/* ── Nombre de la empresa — alineado con los títulos de página ── */}
          <h1 className="text-xl md:text-2xl font-bold text-text-primary tracking-tight truncate">
            {session?.empresa_nombre || 'LogiPulse Analytics'}
          </h1>

          <div className="flex-1" />

          {/* Notificaciones */}
          <button
            className="w-11 h-11 flex items-center justify-center rounded-full bg-bg-secondary border border-border text-text-secondary hover:text-text-primary hover:border-border-strong transition-all shadow-xs"
            aria-label="Notificaciones"
          >
            <Bell size={17} strokeWidth={2.2} />
          </button>

          {/* Configuración — abre modal */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="w-11 h-11 flex items-center justify-center rounded-full bg-bg-secondary border border-border text-text-secondary hover:text-text-primary hover:border-border-strong transition-all shadow-xs"
            aria-label="Configuración"
          >
            <Settings size={17} strokeWidth={2.2} />
          </button>

          {/* Avatar — solo iniciales (ej. EZ), sin nombre ni rol al lado */}
          <button
            className="w-11 h-11 rounded-full bg-pastel-lavender flex items-center justify-center font-bold text-tone-lavender text-sm shadow-xs hover:shadow-card transition-all"
            title={`${session?.nombre ?? ''} · ${session?.rol === 'superadmin' ? 'Administrador' : 'Usuario'}`}
            aria-label="Perfil del usuario"
          >
            {getInitials(session?.nombre)}
          </button>
        </header>

        {/* Contenido con transición de página */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer global */}
        <footer className="shrink-0 px-6 py-2.5 text-center">
          <p className="text-text-muted text-xs">
            LogiPulse Analytics © 2026 · v{APP_VERSION}
          </p>
        </footer>
      </div>

      {/* ── Settings Modal ─────────────────────────────────── */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Configuración"
        size="md"
      >
        <p className="text-text-muted text-sm mb-5">
          Accede a opciones de tu cuenta y configuración de tu empresa.
        </p>
        <div className="space-y-2">
          {SETTINGS_LINKS.map(({ path, icon: Icon, label, description, tone, iconTone }) => (
            <button
              key={path}
              onClick={() => {
                setSettingsOpen(false)
                navigate(path)
              }}
              className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl border border-border bg-bg-secondary hover:border-border-strong hover:shadow-card transition-all group text-left"
            >
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 bg-${tone}`}
              >
                <Icon size={18} className={`text-${iconTone}`} strokeWidth={2.2} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-text-primary font-semibold text-sm">{label}</p>
                <p className="text-text-muted text-xs mt-0.5 truncate">{description}</p>
              </div>
              <ChevronRight size={16} className="text-text-muted group-hover:text-text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </button>
          ))}
        </div>
      </Modal>
    </div>
  )
}

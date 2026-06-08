import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Menu, X, Sun, Moon, LogOut, ChevronLeft, ChevronRight, RefreshCw, Radio, Building2 } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { getModulesForSession } from '../config/modules'
import LogiPulseDark from '../assets/LogiPulseDark.svg'
import LogiPulseWhite from '../assets/LogiPulseWhite.svg'

const APP_VERSION = import.meta.env.VITE_APP_VERSION ?? '1.0.0-capstone'

function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

function NavItem({ to, icon: Icon, label, collapsed, onClick, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
         ${isActive
          ? 'bg-accent-light text-accent-text border-l-2 border-accent pl-[10px]'
          : 'text-sidebar-text hover:bg-bg-tertiary hover:text-text-primary'
        } ${collapsed ? 'justify-center px-2' : ''}`
      }
    >
      <Icon size={18} strokeWidth={2} />
      {!collapsed && <span className="truncate">{label}</span>}
    </NavLink>
  )
}

export default function AppLayout() {
  const { theme, setLight, setDark } = useTheme()
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const modules = getModulesForSession(session)
  const isAdmin = session?.rol === 'superadmin'
  const homePath = isAdmin ? '/admin/empresas' : '/dashboard'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const logo = theme === 'dark' ? LogiPulseWhite : LogiPulseDark

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">
      {mobileOpen && (
        <div className="fixed inset-0 z-20 bg-black/50 md:hidden" onClick={() => setMobileOpen(false)} aria-hidden />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-30 flex flex-col bg-sidebar-bg border-r border-border transition-all duration-200
          ${collapsed ? 'w-[68px]' : 'w-60'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className={`flex items-center h-16 border-b border-border shrink-0 ${collapsed ? 'justify-center px-2' : 'px-4 gap-3'}`}>
          <img src={logo} alt="LogiPulse" className="h-8 w-8 shrink-0" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-bold text-text-primary text-sm truncate">LogiPulse</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">Analytics</p>
            </div>
          )}
          <button type="button" onClick={() => setMobileOpen(false)} className="md:hidden ml-auto text-text-muted">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <NavItem
            to={homePath}
            icon={isAdmin ? Building2 : Radio}
            label={isAdmin ? 'Administration' : 'Control Tower'}
            collapsed={collapsed}
            onClick={() => setMobileOpen(false)}
            end
          />
          {!isAdmin && modules.filter(m => m.path !== '/dashboard').map(mod => (
            <NavItem
              key={mod.id}
              to={mod.path}
              icon={mod.icon}
              label={mod.label}
              collapsed={collapsed}
              onClick={() => setMobileOpen(false)}
            />
          ))}
          {isAdmin && modules.map(mod => (
            <NavItem
              key={mod.id}
              to={mod.path}
              icon={mod.icon}
              label={mod.label}
              collapsed={collapsed}
              onClick={() => setMobileOpen(false)}
            />
          ))}
        </nav>

        <div className="p-3 border-t border-border space-y-1">
          <div className={`flex ${collapsed ? 'flex-col items-center gap-1' : 'gap-1'}`}>
            <button type="button" onClick={setLight} className={`p-2 rounded-lg ${theme === 'light' ? 'bg-accent-light text-accent-text' : 'text-text-muted hover:bg-bg-tertiary'}`} title="Light">
              <Sun size={16} />
            </button>
            <button type="button" onClick={setDark} className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-accent-light text-accent-text' : 'text-text-muted hover:bg-bg-tertiary'}`} title="Dark">
              <Moon size={16} />
            </button>
            <button type="button" onClick={handleLogout} className="p-2 rounded-lg text-error hover:bg-error-bg" title="Log out">
              <LogOut size={16} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed(c => !c)}
            className="hidden md:flex w-full items-center justify-center p-2 rounded-lg text-text-muted hover:bg-bg-tertiary"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </aside>

      <div className="flex flex-col flex-1 min-w-0">
        <header className="h-14 flex items-center gap-4 px-4 lg:px-6 border-b border-border bg-bg-secondary/80 shrink-0">
          <button type="button" onClick={() => setMobileOpen(true)} className="md:hidden p-2 rounded-lg border border-border">
            <Menu size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-text-primary truncate">
              {session?.empresa_nombre || 'LogiPulse Analytics'}
            </p>
            <p className="text-xs text-text-muted truncate">{session?.email}</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-text-muted">
            <RefreshCw size={12} className="text-success" />
            <span>Sync OK</span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-accent-light text-accent-text flex items-center justify-center text-xs font-bold" title={session?.nombre}>
            {getInitials(session?.nombre)}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet key={location.pathname} />
        </main>

        <footer className="shrink-0 px-4 py-2 border-t border-border text-center text-xs text-text-muted">
          LogiPulse Analytics © 2026 · v{APP_VERSION}
        </footer>
      </div>
    </div>
  )
}

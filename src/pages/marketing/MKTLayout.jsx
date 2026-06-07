import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { FileText, Users, Radar } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const TABS = [
  { to: '/mkt/contenido',   label: 'Contenido',   icon: FileText },
  { to: '/mkt/leads',       label: 'Leads',       icon: Users    },
  { to: '/mkt/prospector',  label: 'Prospector',  icon: Radar    },
]

export default function MKTLayout() {
  const { tieneModulo, isSuperAdmin } = useAuth()

  if (!tieneModulo('MKT') && !isSuperAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-border bg-bg-secondary shrink-0">
        <nav className="flex items-center gap-0.5 px-6 overflow-x-auto">
          {TABS.map(tab => {
            const Icon = tab.icon
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) => `
                  flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap
                  transition-colors duration-150
                  ${isActive
                    ? 'border-accent text-accent'
                    : 'border-transparent text-text-muted hover:text-text-primary hover:border-border'
                  }
                `}
              >
                <Icon size={15} />
                {tab.label}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="flex-1 overflow-y-auto bg-bg-primary">
        <Outlet />
      </div>
    </div>
  )
}

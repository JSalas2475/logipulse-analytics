import { NavLink, Outlet } from 'react-router-dom'
import { Building2, Users } from 'lucide-react'

const NAV_ITEMS = [
  { path: '/admin/empresas', label: 'Empresas', icon: Building2, tone: 'lavender' },
  { path: '/admin/usuarios', label: 'Usuarios', icon: Users,     tone: 'mint' },
]

/**
 * Sub-layout del panel de administración.
 */
export default function AdminLayout() {
  return (
    <div className="flex flex-col h-full">
      {/* Encabezado de sección */}
      <div className="px-6 lg:px-8 pt-6 pb-2">
        <h1 className="text-3xl font-bold text-text-primary tracking-tight">
          Administración
        </h1>
        <p className="text-text-muted text-sm mt-1.5">
          Gestiona empresas, usuarios y permisos del sistema
        </p>

        {/* Pestañas tipo pill */}
        <nav className="flex flex-wrap gap-2 mt-6">
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `
                flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold
                transition-all duration-200
                ${isActive
                  ? 'bg-accent text-white shadow-xs'
                  : 'bg-bg-secondary border border-border text-text-secondary hover:text-text-primary hover:border-border-strong'
                }
              `}
            >
              <Icon size={15} strokeWidth={2.2} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Contenido de la sub-ruta */}
      <div className="flex-1 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  )
}

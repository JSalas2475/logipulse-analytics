import { NavLink, Outlet } from 'react-router-dom'
import { Building2, Users } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'

const NAV_ITEMS = [
  { path: '/admin/empresas', label: 'Companies', icon: Building2 },
  { path: '/admin/usuarios', label: 'Users', icon: Users },
]

export default function AdminLayout() {
  return (
    <div>
      <PageHeader
        title="Administration"
        description="Companies, users, and tenant permissions"
        breadcrumbs={['System', 'Admin']}
      />
      <nav className="flex gap-2 mb-6 border-b border-border pb-3">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
               ${isActive ? 'bg-accent-light text-accent-text' : 'text-text-secondary hover:bg-bg-tertiary'}`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  )
}

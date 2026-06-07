/**
 * Catálogo de módulos de LogiPulse Analytics.
 * IDs en mayúsculas para coincidir con `modulos_asignados` de la sesión.
 */
import {
  Radio,
  Truck,
  ShieldAlert,
  Database,
  UsersRound,
  CheckSquare,
  Building2,
  Users,
  Brain,
  Plug,
} from 'lucide-react'

export const MODULES = [
  {
    id: 'dashboard',
    path: '/dashboard',
    icon: Radio,
    label: 'Control Tower',
    description: 'KPIs de transporte y dispatch en tiempo real',
    color: '#0EA5E9',
    alwaysVisible: true,
  },
  {
    id: 'FIN',
    path: '/fin',
    icon: Truck,
    label: 'Freight Audit',
    description: 'Rendimiento de carriers, costos y discrepancias',
    color: '#10B981',
  },
  {
    id: 'LGL',
    path: '/lgl',
    icon: ShieldAlert,
    label: 'Risk & Compliance',
    description: 'Disrupciones, aduanas y cumplimiento logístico',
    color: '#F97316',
  },
  {
    id: 'DPM',
    path: '/pipeline',
    icon: Database,
    label: 'Data Pipeline',
    description: 'Ingesta EDI, calidad de datos y latencia',
    color: '#6366F1',
    alwaysVisible: false,
    hidden: true,
  },
  {
    id: 'MKT',
    path: '/mkt',
    icon: Radio,
    label: 'Marketing',
    description: 'Deprecated — oculto en Fase 1',
    color: '#ec4899',
    hidden: true,
  },
  {
    id: 'DO',
    path: '/do',
    icon: Radio,
    label: 'Desarrollo Organizacional',
    description: 'Deprecated — oculto en Fase 1',
    color: '#3b82f6',
    hidden: true,
  },
  {
    id: 'team',
    path: '/team',
    icon: UsersRound,
    label: 'Team',
    description: 'Tareas compartidas con tu equipo, kanban y proyectos',
    color: '#06b6d4',
    alwaysVisible: true,
  },
  {
    id: 'personal',
    path: '/personal',
    icon: CheckSquare,
    label: 'Personal',
    description: 'Tus pendientes, notas y recordatorios personales',
    color: '#f97316',
    alwaysVisible: true,
  },
  {
    id: 'ia',
    path: '/ia',
    icon: Brain,
    label: 'LogiPulse AI',
    description: 'Configura el contexto de IA para análisis logístico',
    color: '#a855f7',
  },
  {
    id: 'integraciones',
    path: '/integraciones',
    icon: Plug,
    label: 'Integraciones',
    description: 'Conecta TMS, WMS y fuentes de datos',
    color: '#14b8a6',
  },
]

export const SETTINGS_MODULES = ['ia', 'integraciones']

export const ADMIN_MODULES = [
  {
    id: 'admin-empresas',
    path: '/admin/empresas',
    icon: Building2,
    label: 'Empresas',
    color: '#8b5cf6',
  },
  {
    id: 'admin-usuarios',
    path: '/admin/usuarios',
    icon: Users,
    label: 'Usuarios',
    color: '#6366f1',
  },
]

export function getModulesForSession(session) {
  if (!session) return []
  if (session.rol === 'superadmin') return ADMIN_MODULES
  return MODULES.filter(m => {
    if (m.hidden) return false
    if (m.alwaysVisible) return true
    return session.modulos_asignados?.includes(m.id) ?? false
  })
}

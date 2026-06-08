/**
 * Module catalog — LogiPulse Analytics (logistics only).
 */
import {
  Radio,
  Truck,
  ShieldAlert,
  Database,
  Building2,
  Users,
  Brain,
  Plug,
} from 'lucide-react'

/** IDs assignable in admin (company / user). Excludes dashboard and admin. */
export const ALL_MODULE_IDS = ['FIN', 'LGL', 'DPM', 'ia', 'integraciones']

export const MODULES = [
  {
    id: 'dashboard',
    path: '/dashboard',
    icon: Radio,
    label: 'Control Tower',
    description: 'Real-time transport KPIs and dispatch',
    color: '#0EA5E9',
    alwaysVisible: true,
  },
  {
    id: 'FIN',
    path: '/fin',
    icon: Truck,
    label: 'Freight Audit',
    description: 'Carriers, costs, and freight discrepancies',
    color: '#10B981',
  },
  {
    id: 'LGL',
    path: '/lgl',
    icon: ShieldAlert,
    label: 'Risk & Compliance',
    description: 'Disruptions, customs, and compliance',
    color: '#F97316',
  },
  {
    id: 'DPM',
    path: '/pipeline',
    icon: Database,
    label: 'Data Pipeline',
    description: 'EDI ingest and data health',
    color: '#6366F1',
  },
  {
    id: 'ia',
    path: '/ia',
    icon: Brain,
    label: 'LogiPulse AI',
    description: 'AI context and logistics assistant',
    color: '#8B5CF6',
  },
  {
    id: 'integraciones',
    path: '/integraciones',
    icon: Plug,
    label: 'Integrations',
    description: 'TMS, WMS, EDI, and ERP',
    color: '#14B8A6',
  },
]

export const ADMIN_MODULES = [
  {
    id: 'admin-empresas',
    path: '/admin/empresas',
    icon: Building2,
    label: 'Companies',
    color: '#8b5cf6',
  },
  {
    id: 'admin-usuarios',
    path: '/admin/usuarios',
    icon: Users,
    label: 'Users',
    color: '#6366f1',
  },
]

export function getModulesForSession(session) {
  if (!session) return []
  if (session.rol === 'superadmin') return ADMIN_MODULES
  return MODULES.filter(m => {
    if (m.alwaysVisible) return true
    return session.modulos_asignados?.includes(m.id) ?? false
  })
}

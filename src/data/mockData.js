/**
 * Datos mock para el panel de administración.
 */

export const EMPRESAS_MOCK = [
  {
    id: 'e001',
    nombre: 'NorthLine Logistics',
    industria: 'Transporte y Logística',
    modulos_habilitados: ['FIN', 'LGL'],
    perfiles_activos: 3,
    estado: 'activa',
    contacto: 'ops@northline-demo.com',
    ciudad: 'Dallas, TX',
    logo: null,
  },
  {
    id: 'e002',
    nombre: 'GulfFreight Partners',
    industria: 'Transporte y Logística',
    modulos_habilitados: ['FIN', 'LGL'],
    perfiles_activos: 7,
    estado: 'activa',
    contacto: 'dispatch@gulffreight-demo.com',
    ciudad: 'Houston, TX',
    logo: null,
  },
]

export const USUARIOS_MOCK = [
  {
    id: 'u001',
    nombre: 'Administrador',
    apellido: 'Sistema',
    email: 'admin@logipulse-demo.com',
    rol: 'superadmin',
    empresa_id: null,
    empresa: 'LogiPulse',
    modulos_asignados: ['FIN', 'LGL'],
    estado: 'activo',
  },
  {
    id: 'u002',
    nombre: 'Analyst',
    apellido: 'Demo',
    email: 'analyst@northline-demo.com',
    rol: 'usuario',
    empresa_id: 'e001',
    empresa: 'NorthLine Logistics',
    modulos_asignados: ['FIN', 'LGL'],
    estado: 'activo',
  },
]

export const MODULE_LABELS = {
  FIN: 'Freight Audit',
  LGL: 'Risk & Compliance',
  DPM: 'Data Pipeline',
  ia: 'LogiPulse AI',
  integraciones: 'Integraciones',
}

export const ROL_LABELS = {
  superadmin: 'Superadmin',
  admin:      'Administrador',
  usuario:    'Usuario',
}

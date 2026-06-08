import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute, AdminRoute, PageLoader } from './guards'

const Login          = lazy(() => import('../pages/Login'))
const AppLayout      = lazy(() => import('../layouts/AppLayout'))
const ControlTower   = lazy(() => import('../pages/tower/ControlTower'))
const FreightAudit   = lazy(() => import('../pages/freight/FreightAudit'))
const RiskCompliance = lazy(() => import('../pages/compliance/RiskCompliance'))
const DataPipeline   = lazy(() => import('../pages/pipeline/DataPipeline'))
const LogiPulseAI    = lazy(() => import('../pages/ia/LogiPulseAI'))
const Integraciones  = lazy(() => import('../pages/integraciones/Integraciones'))

const AdminLayout     = lazy(() => import('../pages/admin/AdminLayout'))
const EmpresasList    = lazy(() => import('../pages/admin/EmpresasList'))
const EmpresasNueva   = lazy(() => import('../pages/admin/EmpresasNueva'))
const EmpresasDetalle = lazy(() => import('../pages/admin/EmpresasDetalle'))
const UsuariosList    = lazy(() => import('../pages/admin/UsuariosList'))
const UsuariosNuevo   = lazy(() => import('../pages/admin/UsuariosNuevo'))
const UsuariosDetalle = lazy(() => import('../pages/admin/UsuariosDetalle'))
const NotFound        = lazy(() => import('../pages/NotFound'))

const S = ({ children }) => <Suspense fallback={<PageLoader />}>{children}</Suspense>

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <Suspense fallback={<div className="min-h-screen bg-bg-primary" />}>
        <Login />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <S><ControlTower /></S> },
      { path: 'fin',       element: <S><FreightAudit /></S> },
      { path: 'lgl',       element: <S><RiskCompliance /></S> },
      { path: 'pipeline',  element: <S><DataPipeline /></S> },
      { path: 'ia',        element: <S><LogiPulseAI /></S> },
      { path: 'integraciones', element: <S><Integraciones /></S> },
      {
        path: 'admin',
        element: (
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        ),
        children: [
          { index: true, element: <Navigate to="/admin/empresas" replace /> },
          { path: 'empresas',       element: <S><EmpresasList /></S> },
          { path: 'empresas/nueva', element: <S><EmpresasNueva /></S> },
          { path: 'empresas/:id',   element: <S><EmpresasDetalle /></S> },
          { path: 'usuarios',       element: <S><UsuariosList /></S> },
          { path: 'usuarios/nuevo', element: <S><UsuariosNuevo /></S> },
          { path: 'usuarios/:id',   element: <S><UsuariosDetalle /></S> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: (
      <Suspense fallback={null}>
        <NotFound />
      </Suspense>
    ),
  },
])

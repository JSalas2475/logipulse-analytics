import { Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute, AdminRoute, PageLoader } from './guards'
import { lazyWithRetry } from './lazyWithRetry'
import RouteErrorFallback from './RouteErrorFallback'

const Login          = lazyWithRetry(() => import('../pages/Login'))
const AppLayout      = lazyWithRetry(() => import('../layouts/AppLayout'))
const ControlTower   = lazyWithRetry(() => import('../pages/tower/ControlTower'))
const FreightAudit   = lazyWithRetry(() => import('../pages/freight/FreightAudit'))
const RiskCompliance = lazyWithRetry(() => import('../pages/compliance/RiskCompliance'))
const DataPipeline   = lazyWithRetry(() => import('../pages/pipeline/DataPipeline'))
const LogiPulseAI    = lazyWithRetry(() => import('../pages/ia/LogiPulseAI'))
const Integraciones  = lazyWithRetry(() => import('../pages/integraciones/Integraciones'))

const AdminLayout     = lazyWithRetry(() => import('../pages/admin/AdminLayout'))
const EmpresasList    = lazyWithRetry(() => import('../pages/admin/EmpresasList'))
const EmpresasNueva   = lazyWithRetry(() => import('../pages/admin/EmpresasNueva'))
const EmpresasDetalle = lazyWithRetry(() => import('../pages/admin/EmpresasDetalle'))
const UsuariosList    = lazyWithRetry(() => import('../pages/admin/UsuariosList'))
const UsuariosNuevo   = lazyWithRetry(() => import('../pages/admin/UsuariosNuevo'))
const UsuariosDetalle = lazyWithRetry(() => import('../pages/admin/UsuariosDetalle'))
const NotFound        = lazyWithRetry(() => import('../pages/NotFound'))

const S = ({ children }) => <Suspense fallback={<PageLoader />}>{children}</Suspense>

export const router = createBrowserRouter([
  {
    path: '/login',
    errorElement: <RouteErrorFallback />,
    element: (
      <Suspense fallback={<div className="min-h-screen bg-bg-primary" />}>
        <Login />
      </Suspense>
    ),
  },
  {
    path: '/',
    errorElement: <RouteErrorFallback />,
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
    errorElement: <RouteErrorFallback />,
    element: (
      <Suspense fallback={null}>
        <NotFound />
      </Suspense>
    ),
  },
])

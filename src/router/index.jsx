import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute, AdminRoute, PageLoader } from './guards'

/* ── Páginas principales (lazy) ── */
const Login     = lazy(() => import('../pages/Login'))
const AppLayout = lazy(() => import('../layouts/AppLayout'))
const Dashboard = lazy(() => import('../pages/Dashboard'))

/* ── Módulos activos ── */
const FINIndex      = lazy(() => import('../pages/fin/FINIndex'))
const DOIndex       = lazy(() => import('../pages/do/DOIndex'))
const LGLIndex      = lazy(() => import('../pages/lgl/LGLIndex'))
const TeamIndex     = lazy(() => import('../pages/team/TeamIndex'))
const PersonalIndex = lazy(() => import('../pages/personal/PersonalIndex'))

/* ── Módulo Marketing ── */
const MKTLayout           = lazy(() => import('../pages/marketing/MKTLayout'))
const ContenidoWizard     = lazy(() => import('../pages/marketing/ContenidoWizard'))
const Integraciones       = lazy(() => import('../pages/marketing/Integraciones'))
const Leads               = lazy(() => import('../pages/marketing/Leads'))
const EntrenarIA          = lazy(() => import('../pages/marketing/EntrenarIA'))
const Prospector          = lazy(() => import('../pages/marketing/Prospector'))

/* ── Panel de administración ── */
const AdminLayout      = lazy(() => import('../pages/admin/AdminLayout'))
const EmpresasList     = lazy(() => import('../pages/admin/EmpresasList'))
const EmpresasNueva    = lazy(() => import('../pages/admin/EmpresasNueva'))
const EmpresasDetalle  = lazy(() => import('../pages/admin/EmpresasDetalle'))
const UsuariosList     = lazy(() => import('../pages/admin/UsuariosList'))
const UsuariosNuevo    = lazy(() => import('../pages/admin/UsuariosNuevo'))
const UsuariosDetalle  = lazy(() => import('../pages/admin/UsuariosDetalle'))

/* ── Utilidades ── */
const NotFound = lazy(() => import('../pages/NotFound'))

/* Wrapper Suspense reutilizable */
const S = ({ children }) => <Suspense fallback={<PageLoader />}>{children}</Suspense>

/* ── Router ── */
export const router = createBrowserRouter([
  /* Ruta pública */
  {
    path: '/login',
    element: (
      <Suspense fallback={<div className="min-h-screen bg-bg-primary" />}>
        <Login />
      </Suspense>
    ),
  },

  /* Rutas protegidas bajo AppLayout */
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },

      { path: 'dashboard', element: <S><Dashboard /></S> },

      /* Módulos activos */
      { path: 'fin',      element: <S><FINIndex /></S>      },
      { path: 'do',       element: <S><DOIndex /></S>       },
      { path: 'lgl',      element: <S><LGLIndex /></S>      },
      { path: 'team',     element: <S><TeamIndex /></S>     },
      { path: 'personal', element: <S><PersonalIndex /></S> },

      /* Rutas globales de empresa (sidebar, todos los usuarios) */
      { path: 'ia',            element: <S><EntrenarIA /></S>  },
      { path: 'integraciones', element: <S><Integraciones /></S> },

      /* Módulo Marketing — rutas anidadas */
      {
        path: 'mkt',
        element: <S><MKTLayout /></S>,
        children: [
          { index: true,        element: <Navigate to="/mkt/contenido" replace /> },
          { path: 'contenido',  element: <S><ContenidoWizard /></S> },
          { path: 'leads',      element: <S><Leads /></S>          },
          { path: 'prospector', element: <S><Prospector /></S>     },
        ],
      },

      /* Panel de administración — exclusivo superadmin */
      {
        path: 'admin',
        element: (
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        ),
        children: [
          /* /admin → /admin/empresas */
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

  /* Catch-all 404 */
  {
    path: '*',
    element: (
      <Suspense fallback={null}>
        <NotFound />
      </Suspense>
    ),
  },
])

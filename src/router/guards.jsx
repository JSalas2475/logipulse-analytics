import { Suspense } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import SkeletonLoader from '../components/ui/SkeletonLoader'
import { BrandedLoader } from '../components/ui/Loader'

/**
 * PageLoader — skeleton in-page para fallback de Suspense (chunks lazy).
 * NO se usa para la carga inicial de auth (eso usa BrandedLoader).
 */
export function PageLoader() {
  return (
    <div className="p-8 space-y-4">
      <SkeletonLoader lines={2} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {[1, 2, 3].map(i => <SkeletonLoader key={i} card lines={3} />)}
      </div>
    </div>
  )
}

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  // Solo mostrar loader en la carga inicial (antes de tener sesión).
  // Si ya está autenticado, NO mostrar loader aunque loading sea true
  // (evita que al refrescar el token se blanquee la pantalla al hacer alt-tab)
  if (loading && !isAuthenticated) return <BrandedLoader />
  if (!isAuthenticated)            return <Navigate to="/login" replace />
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

export function AdminRoute({ children }) {
  const { isAuthenticated, isSuperAdmin, loading } = useAuth()
  if (loading)          return <BrandedLoader />
  if (!isAuthenticated) return <Navigate to="/login"    replace />
  if (!isSuperAdmin)    return <Navigate to="/dashboard" replace />
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

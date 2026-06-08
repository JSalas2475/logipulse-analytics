import { RouterProvider } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/ui/Toast'
import EnvSetupScreen from './components/EnvSetupScreen'
import { isSupabaseConfigured } from './lib/supabase'
import { router } from './router'

/**
 * Raíz de la aplicación LogiPulse Analytics.
 * Orden de providers (de afuera hacia adentro):
 *   ThemeProvider → aplica clase al <html> inmediatamente
 *   AuthProvider  → gestiona sesión
 *   ToastProvider → notificaciones globales
 *   RouterProvider → rutas
 */
export default function App() {
  if (!isSupabaseConfigured) {
    return (
      <ThemeProvider>
        <EnvSetupScreen />
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

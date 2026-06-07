import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

async function getEmpresaDatos(empresa_id) {
  if (!empresa_id) return null
  // RLS permite a un usuario autenticado leer su propia empresa.
  const { data, error } = await supabase
    .from('empresas')
    .select('logo_dark, logo_light, contexto_ia')
    .eq('id', empresa_id)
    .maybeSingle()
  if (error) {
    // No fallar silenciosamente — esto causa que la app no muestre logos
    // sin razón aparente. Si pasa en producción, abre DevTools → Console.
    console.error('[AuthContext] getEmpresaDatos failed:', error)
    return null
  }
  return data ?? null
}

const AuthContext = createContext(null)

// El bootstrap del superadmin se ejecuta UNA VEZ por SQL desde el dashboard
// de Supabase (ver supabase/migrations/00_bootstrap_superadmin.sql).
// Ya no necesitamos service_role en el cliente para crearlo.
const SUPERADMIN_EMAIL = import.meta.env.VITE_SUPERADMIN_EMAIL

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  async function cargarPerfil(authUser) {
    try {
      // RLS permite a cada usuario leer su propio perfil
      const { data: profile } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle()

      const esSuperadmin = SUPERADMIN_EMAIL ? authUser.email === SUPERADMIN_EMAIL : false

      const empresa_id  = profile?.empresa_id ?? null
      const empresaDatos = await getEmpresaDatos(empresa_id)

      setSession({
        id:                authUser.id,
        email:             authUser.email,
        nombre:            profile?.nombre            ?? (esSuperadmin ? 'Administrador' : authUser.email),
        rol:               profile?.rol               ?? (esSuperadmin ? 'superadmin' : 'usuario'),
        empresa_id,
        empresa_nombre:    profile?.empresa_nombre    ?? (esSuperadmin ? 'LogiPulse' : null),
        modulos_asignados: profile?.modulos_asignados ?? (esSuperadmin ? ['FIN', 'MKT', 'DO', 'LGL'] : []),
        theme:             profile?.theme             ?? 'dark',
        logo_dark:         empresaDatos?.logo_dark    ?? null,
        logo_light:        empresaDatos?.logo_light   ?? null,
        contexto_ia:       empresaDatos?.contexto_ia  ?? null,
      })
    } catch {
      const esSuperadmin = SUPERADMIN_EMAIL ? authUser.email === SUPERADMIN_EMAIL : false
      setSession({
        id:                authUser.id,
        email:             authUser.email,
        nombre:            esSuperadmin ? 'Administrador' : authUser.email,
        rol:               esSuperadmin ? 'superadmin' : 'usuario',
        empresa_id:        null,
        empresa_nombre:    esSuperadmin ? 'LogiPulse' : null,
        modulos_asignados: esSuperadmin ? ['FIN', 'MKT', 'DO', 'LGL'] : [],
        theme:             'dark',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // onAuthStateChange dispara INITIAL_SESSION al montar — maneja sesión existente y cambios
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
        if (s?.user) {
          setLoading(true) // garantiza que ProtectedRoute espere mientras carga el perfil
          cargarPerfil(s.user)
        } else setLoading(false)
      } else if (event === 'SIGNED_OUT') {
        setSession(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const login = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { ok: false, error: 'Credenciales incorrectas.' }
    // onAuthStateChange → cargarPerfil → setLoading(false)
    return { ok: true }
  }

  const logout = async () => {
    await supabase.auth.signOut()
  }

  const refreshContexto = (contexto_ia) => {
    setSession(prev => prev ? { ...prev, contexto_ia } : prev)
  }

  return (
    <AuthContext.Provider value={{
      session,
      loading,
      isAuthenticated: Boolean(session),
      isSuperAdmin:    session?.rol === 'superadmin',
      tieneModulo:     (mod) => session?.modulos_asignados?.includes(mod) ?? false,
      login,
      logout,
      refreshContexto,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}

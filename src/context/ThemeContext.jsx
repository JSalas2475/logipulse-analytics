import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'lp_theme'
const LEGACY_STORAGE_KEY = 'lf_theme'

const ThemeContext = createContext(null)

/**
 * Proveedor de tema — envuelve toda la aplicación.
 * Aplica clase 'dark' o 'light' al elemento <html>.
 * Estado inicial: dark (o lo que haya en localStorage).
 */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(STORAGE_KEY)
      ?? localStorage.getItem(LEGACY_STORAGE_KEY)
      ?? 'light'
  })

  // Sincronizar clase en <html> cada vez que cambia el tema
  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark', 'light')
    root.classList.add(theme)
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  // Alterna entre dark y light
  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))

  // Atajos directos para botones separados (sol = light, luna = dark)
  const setLight = () => setTheme('light')
  const setDark  = () => setTheme('dark')

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, setLight, setDark }}>
      {children}
    </ThemeContext.Provider>
  )
}

/**
 * Hook de acceso al contexto de tema.
 * Uso: const { theme, toggleTheme } = useTheme()
 */
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme debe usarse dentro de <ThemeProvider>')
  return ctx
}

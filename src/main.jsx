import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ChunkErrorBoundary from './components/ChunkErrorBoundary.jsx'

if (import.meta.env.DEV) {
  window.__debugAuth = () => {
    const perfiles = JSON.parse(localStorage.getItem('lf_perfiles') || '[]')
    const session  = JSON.parse(localStorage.getItem('lf_session')  || 'null')
    console.group('%c[LogiPulse] lf_perfiles', 'color:#0EA5E9;font-weight:bold')
    if (perfiles.length === 0) {
      console.warn('lf_perfiles está vacío')
    } else {
      console.table(perfiles.map(p => ({
        id:       (p.id ?? '').substring(0, 8),
        nombre:   p.nombre,
        email:    p.email,
        rol:      p.rol,
        activo:   p.activo,
      })))
    }
    console.log('Sesión activa:', session)
    console.groupEnd()
  }

  console.log(
    '%c[LogiPulse] Dev tools listos\n  window.__debugAuth()',
    'color:#0EA5E9;font-weight:bold'
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ChunkErrorBoundary>
      <App />
    </ChunkErrorBoundary>
  </StrictMode>,
)

import { Component } from 'react'

/**
 * Detecta errores de "Failed to fetch dynamically imported module" que
 * ocurren cuando el usuario tiene el index.html cacheado de un deploy
 * anterior pero los chunks JS hashed cambiaron en un deploy nuevo.
 *
 * Si detecta este error, recarga la página automáticamente UNA VEZ
 * (controlado con sessionStorage para evitar loops infinitos).
 */
const RELOAD_FLAG = 'lf_chunk_reloaded'

function isChunkLoadError(error) {
  const msg = error?.message ?? ''
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Loading chunk') ||
    msg.includes('Importing a module script failed')
  )
}

export default class ChunkErrorBoundary extends Component {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error) {
    if (isChunkLoadError(error)) {
      const alreadyReloaded = sessionStorage.getItem(RELOAD_FLAG)
      if (!alreadyReloaded) {
        sessionStorage.setItem(RELOAD_FLAG, String(Date.now()))
        window.location.reload()
        return { hasError: false, error: null }
      }
    }
    return { hasError: true, error }
  }

  componentDidMount() {
    // Reset del flag al cargar exitosamente — la siguiente sesión podrá recargar
    // una vez más si vuelve a haber otro deploy.
    const stamp = Number(sessionStorage.getItem(RELOAD_FLAG))
    if (stamp && Date.now() - stamp > 30_000) {
      // Pasaron más de 30s desde el reload → la carga sí terminó, limpiar flag
      sessionStorage.removeItem(RELOAD_FLAG)
    }
  }

  handleReload = () => {
    sessionStorage.removeItem(RELOAD_FLAG)
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-bg-primary">
        <div className="card max-w-md text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-pastel-pink flex items-center justify-center mb-4">
            <span className="text-2xl">⚠️</span>
          </div>
          <h1 className="text-xl font-bold text-text-primary mb-2">
            Algo salió mal
          </h1>
          <p className="text-text-muted text-sm leading-relaxed mb-5">
            Hubo un error al cargar esta página. Probablemente tu navegador
            tiene una versión vieja de la app en cache.
          </p>
          <button onClick={this.handleReload} className="btn-primary">
            Recargar la página
          </button>
        </div>
      </div>
    )
  }
}

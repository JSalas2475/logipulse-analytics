import { Component } from 'react'

const RELOAD_FLAG = 'lp_chunk_reload'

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
    const stamp = Number(sessionStorage.getItem(RELOAD_FLAG))
    if (stamp && Date.now() - stamp > 30_000) {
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
            Something went wrong
          </h1>
          <p className="text-text-muted text-sm leading-relaxed mb-5">
            Your browser may have a cached version from a previous deploy. Reload to fetch the latest app.
          </p>
          <button type="button" onClick={this.handleReload} className="btn-primary">
            Reload page
          </button>
        </div>
      </div>
    )
  }
}

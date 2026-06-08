import { useEffect } from 'react'
import { useRouteError, isRouteErrorResponse } from 'react-router-dom'

const RELOAD_KEY = 'lp_chunk_reload'

function isChunkLoadError(error) {
  const msg = error?.message ?? String(error ?? '')
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk')
  )
}

export default function RouteErrorFallback() {
  const error = useRouteError()
  const chunkError = isChunkLoadError(error)
  const message = isRouteErrorResponse(error)
    ? error.statusText
    : error?.message ?? 'Unknown error'

  useEffect(() => {
    if (chunkError && !sessionStorage.getItem(RELOAD_KEY)) {
      sessionStorage.setItem(RELOAD_KEY, '1')
      window.location.reload()
    }
  }, [chunkError])

  if (chunkError && !sessionStorage.getItem(RELOAD_KEY)) {
    return null
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg-primary">
      <div className="card max-w-md text-center">
        <h1 className="text-xl font-bold text-text-primary mb-2">Something went wrong</h1>
        <p className="text-text-muted text-sm mb-5">
          {chunkError
            ? 'A new version was deployed. Reload to fetch the latest files.'
            : message}
        </p>
        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem(RELOAD_KEY)
            window.location.reload()
          }}
          className="btn-primary"
        >
          Reload page
        </button>
      </div>
    </div>
  )
}

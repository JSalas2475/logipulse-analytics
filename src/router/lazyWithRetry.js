import { lazy } from 'react'

const RELOAD_KEY = 'lp_chunk_reload'

/**
 * Wraps React.lazy() to auto-reload once when a hashed chunk 404s after deploy.
 */
export function lazyWithRetry(importFn) {
  return lazy(async () => {
    try {
      const mod = await importFn()
      sessionStorage.removeItem(RELOAD_KEY)
      return mod
    } catch (err) {
      const msg = err?.message ?? ''
      const isChunkError =
        msg.includes('Failed to fetch dynamically imported module') ||
        msg.includes('Importing a module script failed') ||
        msg.includes('Loading chunk')

      if (isChunkError && !sessionStorage.getItem(RELOAD_KEY)) {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
        window.location.reload()
        return new Promise(() => {})
      }
      throw err
    }
  })
}

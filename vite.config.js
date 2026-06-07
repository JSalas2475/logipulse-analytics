import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Las llamadas a Anthropic y Google CSE ahora pasan por las Edge Functions
// `ai-claude` y `search-cse` de Supabase (ver supabase/functions/). El proxy
// local solo se mantiene para servicios cuya migración a Edge Function
// queda pendiente (Serper, GreenAPI).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    server: {
      proxy: {
        // Serper.dev — Google Search API (fallback de pago de CSE)
        '/api/serper': {
          target:       'https://google.serper.dev',
          changeOrigin: true,
          rewrite:      (path) => path.replace(/^\/api\/serper/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.setHeader('X-API-KEY',     env.VITE_SERPER_API_KEY)
              proxyReq.setHeader('Content-Type',  'application/json')
            })
          },
        },

        // Green API — WhatsApp REST (token va en la URL, no en headers)
        '/api/greenapi': {
          target:       'https://api.green-api.com',
          changeOrigin: true,
          rewrite:      (path) => path.replace(/^\/api\/greenapi/, ''),
        },
      },
    },
  }
})

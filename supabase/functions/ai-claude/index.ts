// Edge Function: ai-claude
// Proxy a la API de Anthropic. Recibe el cuerpo del request del frontend,
// le añade el header `x-api-key` con la key REAL (que solo vive aquí),
// y reenvía a https://api.anthropic.com/v1/messages.
//
// Requiere que el caller esté autenticado (verify_jwt en config.toml = true).
// Esto evita que cualquier persona externa consuma tu cuota.
import { corsHeaders, handleCors, errorResponse } from '../_shared/cors.ts'

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'

Deno.serve(async (req) => {
  const cors = handleCors(req)
  if (cors) return cors

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405)
  }

  // Verificar JWT del caller — Edge Functions con verify_jwt=true ya validan
  // el JWT antes de llegar aquí, pero confirmamos que existe.
  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return errorResponse('Missing Authorization header', 401)
  }

  const apiKey = Deno.env.get('ANTHROPIC_API_KEY')
  if (!apiKey) {
    return errorResponse('ANTHROPIC_API_KEY not configured in Edge Function secrets', 500)
  }

  try {
    const body = await req.text()
    const upstream = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01',
        'content-type':      'application/json',
      },
      body,
    })

    const responseBody = await upstream.text()
    return new Response(responseBody, {
      status: upstream.status,
      headers: {
        ...corsHeaders,
        'content-type': upstream.headers.get('content-type') ?? 'application/json',
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream error'
    return errorResponse(message, 502)
  }
})

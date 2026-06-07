// Edge Function: search-cse
// Proxy a Google Custom Search Engine. El frontend manda el query, esta función
// añade GOOGLE_API_KEY y GOOGLE_CSE_ID (que solo viven aquí) y devuelve el resultado.
import { corsHeaders, handleCors, jsonResponse, errorResponse } from '../_shared/cors.ts'

const CSE_URL = 'https://www.googleapis.com/customsearch/v1'

Deno.serve(async (req) => {
  const cors = handleCors(req)
  if (cors) return cors

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405)
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return errorResponse('Missing Authorization header', 401)
  }

  const apiKey = Deno.env.get('GOOGLE_API_KEY')
  const cseId  = Deno.env.get('GOOGLE_CSE_ID')
  if (!apiKey || !cseId) {
    return errorResponse('GOOGLE_API_KEY or GOOGLE_CSE_ID not configured', 500)
  }

  try {
    const body = await req.json()
    const { q, num = 10, start = 1, gl, hl, lr, dateRestrict } = body

    if (!q || typeof q !== 'string') {
      return errorResponse('Missing or invalid query parameter "q"', 400)
    }

    const params = new URLSearchParams({
      key: apiKey,
      cx:  cseId,
      q,
      num: String(num),
      start: String(start),
    })
    if (gl)            params.set('gl', gl)
    if (hl)            params.set('hl', hl)
    if (lr)            params.set('lr', lr)
    if (dateRestrict)  params.set('dateRestrict', dateRestrict)

    const upstream = await fetch(`${CSE_URL}?${params}`)
    const responseBody = await upstream.text()

    return new Response(responseBody, {
      status: upstream.status,
      headers: { ...corsHeaders, 'content-type': 'application/json' },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream error'
    return errorResponse(message, 502)
  }
})

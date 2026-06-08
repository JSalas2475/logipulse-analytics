// Edge Function: ai-gemini — Google Gemini API proxy
import { corsHeaders, handleCors, errorResponse, jsonResponse } from '../_shared/cors.ts'

const DEFAULT_MODEL = 'gemini-2.5-flash'
const DEFAULT_MAX_TOKENS = 2048

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ChatRequest {
  system?: string
  messages?: ChatMessage[]
  model?: string
  max_tokens?: number
}

function toGeminiRole(role: string): 'user' | 'model' {
  return role === 'assistant' ? 'model' : 'user'
}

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

  const apiKey = Deno.env.get('GEMINI_API_KEY') ?? Deno.env.get('GOOGLE_API_KEY')
  if (!apiKey) {
    return errorResponse('GEMINI_API_KEY not configured in Edge Function secrets', 500)
  }

  try {
    const body: ChatRequest = await req.json()
    const messages = body.messages ?? []
    if (!messages.length) {
      return errorResponse('messages array is required', 400)
    }

    const model = body.model ?? DEFAULT_MODEL
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

    const payload: Record<string, unknown> = {
      contents: messages.map(m => ({
        role: toGeminiRole(m.role),
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        maxOutputTokens: body.max_tokens ?? DEFAULT_MAX_TOKENS,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }

    if (body.system?.trim()) {
      payload.systemInstruction = { parts: [{ text: body.system }] }
    }

    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const data = await upstream.json()

    if (!upstream.ok) {
      let msg = data?.error?.message ?? `Gemini ${upstream.status}`
      if (msg.includes('limit: 0') || msg.includes('free_tier')) {
        msg += ' — Try gemini-2.5-flash in AI Studio or link billing in Google Cloud.'
      }
      return errorResponse(msg, upstream.status)
    }

    const candidate = data?.candidates?.[0]
    const finishReason = candidate?.finishReason ?? 'STOP'
    let text = candidate?.content?.parts
      ?.filter((p: { thought?: boolean }) => !p.thought)
      ?.map((p: { text?: string }) => p.text ?? '')
      .join('')
      .trim() ?? ''

    if (finishReason === 'MAX_TOKENS' && text) {
      text += '\n\n[Response truncated — try a shorter question.]'
    }

    return jsonResponse({ content: [{ text }], finishReason })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream error'
    return errorResponse(message, 502)
  }
})

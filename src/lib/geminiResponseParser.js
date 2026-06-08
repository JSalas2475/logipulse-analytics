/**
 * Contract test mirror of supabase/functions/_shared/geminiResponse.ts
 * Keep logic in sync with the Edge Function parser.
 */

export function toGeminiRole(role) {
  return role === 'assistant' ? 'model' : 'user'
}

/**
 * @param {unknown} data - Raw Gemini generateContent JSON
 * @returns {{ text: string, finishReason: string }}
 */
export function parseGeminiResponse(data) {
  const candidate = data?.candidates?.[0]
  const finishReason = candidate?.finishReason ?? 'STOP'
  let text = candidate?.content?.parts
    ?.filter((p) => !p.thought)
    ?.map((p) => p.text ?? '')
    .join('')
    .trim() ?? ''

  if (finishReason === 'MAX_TOKENS' && text) {
    text += '\n\n[Response truncated — try a shorter question.]'
  }

  return { text, finishReason }
}

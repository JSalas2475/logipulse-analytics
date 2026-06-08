export function toGeminiRole(role: string): 'user' | 'model' {
  return role === 'assistant' ? 'model' : 'user'
}

export function parseGeminiResponse(data: {
  candidates?: Array<{
    finishReason?: string
    content?: { parts?: Array<{ text?: string; thought?: boolean }> }
  }>
}): { text: string; finishReason: string } {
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

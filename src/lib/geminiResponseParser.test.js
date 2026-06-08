import { describe, it, expect } from 'vitest'
import { parseGeminiResponse, toGeminiRole } from './geminiResponseParser'

describe('toGeminiRole', () => {
  it('maps assistant to model', () => {
    expect(toGeminiRole('assistant')).toBe('model')
    expect(toGeminiRole('user')).toBe('user')
  })
})

describe('parseGeminiResponse', () => {
  it('extracts text from standard candidate', () => {
    const data = {
      candidates: [{
        finishReason: 'STOP',
        content: { parts: [{ text: 'Three at-risk shipments on Laredo lane.' }] },
      }],
    }
    const { text, finishReason } = parseGeminiResponse(data)
    expect(text).toBe('Three at-risk shipments on Laredo lane.')
    expect(finishReason).toBe('STOP')
  })

  it('skips thought parts', () => {
    const data = {
      candidates: [{
        finishReason: 'STOP',
        content: {
          parts: [
            { thought: true, text: 'internal reasoning' },
            { text: 'Visible answer.' },
          ],
        },
      }],
    }
    expect(parseGeminiResponse(data).text).toBe('Visible answer.')
  })

  it('appends truncation notice on MAX_TOKENS', () => {
    const data = {
      candidates: [{
        finishReason: 'MAX_TOKENS',
        content: { parts: [{ text: 'Partial' }] },
      }],
    }
    const { text } = parseGeminiResponse(data)
    expect(text).toContain('Partial')
    expect(text).toContain('[Response truncated')
  })

  it('handles empty candidates', () => {
    const { text, finishReason } = parseGeminiResponse({ candidates: [] })
    expect(text).toBe('')
    expect(finishReason).toBe('STOP')
  })
})

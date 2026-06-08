import { useState, useRef, useEffect } from 'react'
import { Send, Loader2, Sparkles } from 'lucide-react'
import { chat, withEmpresaContext } from '../../lib/ai'
import { buildOperationalSnapshot } from '../../lib/aiContextBuilder'

const BASE_SYSTEM = `You are LogiPulse AI, a logistics and supply chain operations assistant.
Respond in English, concisely and actionably. Use company context and the LIVE OPERATIONAL SNAPSHOT when available.
Focus on KPIs (OTD, cost/mile, dwell), carriers, risk alerts, customs compliance, and EDI ingest health.
Keep answers to at most 5 bullet points or 150 words unless the user asks for detail.`

const SUGGESTED_PROMPTS = [
  'Summarize at-risk shipments and recommended actions',
  'Explain the impact of the Laredo customs alert',
  'Recommend actions if OTD drops below 90%',
]

export default function LogisticsChat({ contexto_ia, empresaId, empresaNombre }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const send = async (text) => {
    const trimmed = (text ?? input).trim()
    if (!trimmed || sending) return

    setError(null)
    setInput('')
    const userMsg = { role: 'user', content: trimmed }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setSending(true)

    try {
      const snapshot = empresaId ? await buildOperationalSnapshot(empresaId) : ''
      const system = [
        withEmpresaContext(BASE_SYSTEM, contexto_ia),
        snapshot,
      ].filter(Boolean).join('\n\n')

      const reply = await chat(
        nextMessages.map(m => ({ role: m.role, content: m.content })),
        { system, max_tokens: 2048 },
      )
      setMessages(prev => [...prev, { role: 'assistant', content: reply || 'No response.' }])
    } catch (err) {
      setError(err.message ?? 'Failed to reach assistant')
      setMessages(prev => prev.slice(0, -1))
      setInput(trimmed)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="panel flex flex-col h-[min(560px,calc(100vh-220px))]">
      <div className="flex items-center gap-2 pb-3 border-b border-border shrink-0">
        <Sparkles size={18} className="text-accent" />
        <div>
          <p className="font-semibold text-text-primary text-sm">Logistics assistant</p>
          <p className="text-xs text-text-muted">{empresaNombre ?? 'Tenant'}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-3 min-h-0">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-text-muted">
              Ask about operations, risks, or KPIs. Tenant context and live shipment data are injected automatically.
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => send(p)}
                  className="text-xs px-3 py-1.5 rounded-full bg-bg-tertiary text-text-secondary hover:bg-accent-light hover:text-accent-text transition-colors text-left"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-sm rounded-lg px-3 py-2 max-w-[95%] whitespace-pre-wrap ${
              m.role === 'user'
                ? 'ml-auto bg-accent text-white'
                : 'mr-auto bg-bg-tertiary text-text-primary border border-border'
            }`}
          >
            {m.content}
          </div>
        ))}

        {sending && (
          <div className="flex items-center gap-2 text-text-muted text-sm">
            <Loader2 size={14} className="animate-spin" />
            Analyzing…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <p className="text-xs text-red-500 mb-2 shrink-0">
          {error}. Check GEMINI_API_KEY in Supabase Edge Functions → Secrets.
        </p>
      )}

      <form
        className="flex gap-2 pt-3 border-t border-border shrink-0"
        onSubmit={e => { e.preventDefault(); send() }}
      >
        <input
          type="text"
          className="input flex-1"
          placeholder="Ask about shipments, carriers, alerts…"
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={sending}
        />
        <button type="submit" disabled={sending || !input.trim()} className="btn-primary px-3">
          {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </form>
    </div>
  )
}

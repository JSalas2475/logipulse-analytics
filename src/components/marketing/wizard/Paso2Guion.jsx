import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, ChevronLeft, ChevronDown, ChevronUp, Send, RefreshCw, Check, Edit3, X } from 'lucide-react'

import { claude, withEmpresaContext } from '../../../lib/claude'
import { useAuth } from '../../../context/AuthContext'

const LOADING_MSGS = [
  'Analizando el tema…',
  'Construyendo la estructura narrativa…',
  'Redactando el guion del longform…',
  'Ajustando tono y audiencia…',
  'Finalizando el guion…',
]

const SYSTEM_PROMPT = `Eres un experto en contenido de video para LinkedIn, YouTube e Instagram orientado a audiencias de negocio de alto nivel (directivos, C-Level, emprendedores). Generas guiones de video longform (15-25 minutos) con una estructura probada de alto engagement.

Cuando el usuario te dé el tema, contexto y audiencia, genera un guion completo con este formato EXACTO:

**Título del Longform:** [título atractivo y directo]

## GUION GENERADO

### HOOK (0:00 – 0:45)
[Apertura que engancha en los primeros 3 segundos, plantea el problema o la promesa]

### INTRO PERSONAL (0:45 – 2:00)
[Credibilidad del speaker, por qué debe escucharte]

### PROBLEMA (2:00 – 5:00)
[Desarrolla el problema que tiene la audiencia en detalle]

### DESARROLLO (5:00 – 18:00)
[Contenido principal: 3-5 puntos clave con ejemplos, datos y storytelling]

### LLAMADA A LA ACCIÓN (18:00 – 20:00)
[CTA clara: comentar, seguir, suscribirse, descargar]

### OUTRO (20:00 – 22:00)
[Cierre memorable, preview del siguiente video]

Usa lenguaje directo, coloquial pero profesional. Incluye [B-ROLL: descripción] donde aplique. Mantén el guion completo con los diálogos listos para grabar.`

function parseGuion(text) {
  const sections = []
  const lines = text.split('\n')
  let currentSection = null

  for (const line of lines) {
    const headingMatch = line.match(/^###\s+(.+)/)
    if (headingMatch) {
      if (currentSection) sections.push(currentSection)
      currentSection = { title: headingMatch[1].trim(), content: '' }
    } else if (currentSection) {
      currentSection.content += (currentSection.content ? '\n' : '') + line
    }
  }
  if (currentSection) sections.push(currentSection)
  return sections
}

function extractTitulo(text) {
  const match = text.match(/\*\*Título del Longform:\*\*\s*(.+)/i)
  return match ? match[1].trim() : null
}

function GuionSection({ section, onEdit }) {
  const [open, setOpen] = useState(true)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(section.content)

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-3 bg-bg-secondary hover:bg-bg-tertiary transition-colors text-left"
        onClick={() => setOpen(o => !o)}
      >
        <span className="text-sm font-semibold text-text-primary">{section.title}</span>
        {open ? <ChevronUp size={15} className="text-text-muted" /> : <ChevronDown size={15} className="text-text-muted" />}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-3 bg-bg-primary">
              {editing ? (
                <>
                  <textarea
                    className="input resize-none w-full text-sm"
                    rows={Math.max(4, draft.split('\n').length + 1)}
                    value={draft}
                    onChange={e => setDraft(e.target.value)}
                  />
                  <div className="flex gap-2 mt-2 justify-end">
                    <button
                      type="button"
                      onClick={() => { setDraft(section.content); setEditing(false) }}
                      className="btn-secondary text-xs py-1 px-3"
                    >
                      <X size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => { onEdit(section.title, draft); setEditing(false) }}
                      className="btn-primary text-xs py-1 px-3 flex items-center gap-1"
                    >
                      <Check size={13} /> Guardar
                    </button>
                  </div>
                </>
              ) : (
                <div className="relative group">
                  <pre className="text-sm text-text-secondary whitespace-pre-wrap font-sans leading-relaxed">
                    {section.content.trim()}
                  </pre>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 text-text-muted hover:text-accent"
                    title="Editar sección"
                  >
                    <Edit3 size={14} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Paso2Guion({ tema, contexto, audiencia, campanaId, initialGuion, onNext, onBack, onGuionChange }) {
  const { session } = useAuth()
  const [guionRaw, setGuionRaw]   = useState(initialGuion ?? '')
  const [sections, setSections]   = useState(initialGuion ? parseGuion(initialGuion) : [])
  const [loading, setLoading]     = useState(!initialGuion)
  const [loadMsg, setLoadMsg]     = useState(LOADING_MSGS[0])
  const [error, setError]         = useState(null)
  const [chatOpen, setChatOpen]   = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatMsgs, setChatMsgs]   = useState([])
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef(null)
  const loadMsgIdx = useRef(0)
  const loadInterval = useRef(null)

  useEffect(() => {
    if (!initialGuion) generateGuion()
    return () => clearInterval(loadInterval.current)
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMsgs])

  const startLoadingMsgs = () => {
    loadMsgIdx.current = 0
    setLoadMsg(LOADING_MSGS[0])
    loadInterval.current = setInterval(() => {
      loadMsgIdx.current = (loadMsgIdx.current + 1) % LOADING_MSGS.length
      setLoadMsg(LOADING_MSGS[loadMsgIdx.current])
    }, 2800)
  }

  const generateGuion = async () => {
    setLoading(true)
    setError(null)
    startLoadingMsgs()

    const userMsg = `Tema: ${tema}
Audiencia: ${audiencia.join(', ')}
${contexto ? `Contexto adicional: ${contexto}` : ''}`

    try {
      const text = await claude(
        [{ role: 'user', content: userMsg }],
        { system: withEmpresaContext(SYSTEM_PROMPT, session?.contexto_ia), max_tokens: 4096 },
      )
      clearInterval(loadInterval.current)
      setGuionRaw(text)
      setSections(parseGuion(text))
      onGuionChange?.({ raw: text, titulo: extractTitulo(text) })
    } catch (err) {
      clearInterval(loadInterval.current)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEditSection = (title, newContent) => {
    setSections(prev => {
      const updated = prev.map(s => s.title === title ? { ...s, content: newContent } : s)
      const newRaw = updated.map(s => `### ${s.title}\n${s.content}`).join('\n\n')
      setGuionRaw(newRaw)
      onGuionChange?.({ raw: newRaw, titulo: extractTitulo(guionRaw) })
      return updated
    })
  }

  const sendChatMsg = async () => {
    if (!chatInput.trim() || chatLoading) return
    const userText = chatInput.trim()
    setChatInput('')
    const newMsgs = [...chatMsgs, { role: 'user', content: userText }]
    setChatMsgs(newMsgs)
    setChatLoading(true)

    try {
      const text = await claude(
        [{ role: 'user', content: `Guion actual:\n\n${guionRaw}\n\n---\nPetición: ${userText}` }],
        { system: withEmpresaContext(SYSTEM_PROMPT + '\n\nCuando el usuario pida cambios, devuelve el guion completo actualizado con el mismo formato.', session?.contexto_ia), max_tokens: 4096 },
      )

      const hasGuion = text.includes('## GUION GENERADO')
      if (hasGuion) {
        setGuionRaw(text)
        setSections(parseGuion(text))
        onGuionChange?.({ raw: text, titulo: extractTitulo(text) })
      }

      setChatMsgs(prev => [...prev, { role: 'assistant', content: hasGuion ? 'Guion actualizado con tus cambios.' : text }])
    } catch (err) {
      setChatMsgs(prev => [...prev, { role: 'assistant', content: `Error: ${err.message}` }])
    } finally {
      setChatLoading(false)
    }
  }

  const titulo = extractTitulo(guionRaw)

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.22 }}
      className="space-y-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-text-primary">Guion del Longform</h3>
          {titulo && !loading && (
            <p className="text-sm text-accent mt-0.5 font-medium">{titulo}</p>
          )}
        </div>
        {!loading && sections.length > 0 && (
          <button
            type="button"
            onClick={generateGuion}
            className="btn-secondary flex items-center gap-1.5 text-xs shrink-0"
          >
            <RefreshCw size={13} /> Regenerar
          </button>
        )}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          <p className="text-sm text-text-muted animate-pulse">{loadMsg}</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="card bg-error/10 border-error/30 text-error text-sm p-4">
          Error al generar el guion: {error}
          <button onClick={generateGuion} className="ml-3 underline">Reintentar</button>
        </div>
      )}

      {/* Guion sections */}
      {!loading && sections.length > 0 && (
        <div className="space-y-2">
          {sections.map(s => (
            <GuionSection key={s.title} section={s} onEdit={handleEditSection} />
          ))}
        </div>
      )}

      {/* Chat de refinamiento */}
      {!loading && sections.length > 0 && (
        <div className="border border-border rounded-lg overflow-hidden">
          <button
            type="button"
            className="w-full flex items-center justify-between px-4 py-3 bg-bg-secondary hover:bg-bg-tertiary transition-colors"
            onClick={() => setChatOpen(o => !o)}
          >
            <span className="text-sm font-medium text-text-primary">Refinar con IA</span>
            {chatOpen ? <ChevronUp size={15} className="text-text-muted" /> : <ChevronDown size={15} className="text-text-muted" />}
          </button>

          <AnimatePresence initial={false}>
            {chatOpen && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="bg-bg-primary p-4 space-y-3">
                  {chatMsgs.length > 0 && (
                    <div className="space-y-2 max-h-52 overflow-y-auto">
                      {chatMsgs.map((m, i) => (
                        <div key={i} className={`text-xs rounded-md px-3 py-2 ${
                          m.role === 'user'
                            ? 'bg-accent/10 text-accent ml-6'
                            : 'bg-bg-tertiary text-text-secondary mr-6'
                        }`}>
                          {m.content}
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="input flex-1 text-sm"
                      placeholder="Ej. Hazlo más directo, agrega un dato sobre productividad..."
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && sendChatMsg()}
                      disabled={chatLoading}
                    />
                    <button
                      type="button"
                      onClick={sendChatMsg}
                      disabled={chatLoading || !chatInput.trim()}
                      className="btn-primary px-3"
                    >
                      {chatLoading
                        ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        : <Send size={14} />
                      }
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Nav */}
      <div className="flex justify-between pt-2">
        <button onClick={onBack} className="btn-secondary flex items-center gap-1.5">
          <ChevronLeft size={15} /> Atrás
        </button>
        <button
          onClick={onNext}
          disabled={loading || sections.length === 0}
          className="btn-primary flex items-center gap-2"
        >
          Aprobar guion <ChevronRight size={16} />
        </button>
      </div>
    </motion.div>
  )
}

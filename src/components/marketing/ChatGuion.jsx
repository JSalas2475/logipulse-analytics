import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, RefreshCw, Bot, User, Loader2 } from 'lucide-react'
import { claude, HAIKU } from '../../lib/claude'

const SYSTEM_PROMPT = `Eres un estratega de contenido especializado en marketing digital para empresas B2B latinoamericanas.
Tu objetivo es ayudar a crear el guion de un video Longform (15-30 min) que luego se fragmentará
en clips cortos para redes sociales durante la semana.
Haz las siguientes preguntas UNA A LA VEZ en orden natural:

1. ¿Cuál es el tema principal del video de esta semana?
2. ¿Hay algún evento, tendencia o contexto actual que quieras conectar con el tema?
3. ¿A quién va dirigido? (industria, cargo, pain point principal)
4. ¿Cuál es el mensaje clave que debe recordar la audiencia?
5. ¿Tienes ejemplos reales, datos o casos que quieras incluir?
6. ¿Qué acción quieres que tome el espectador al terminar el video?

Después de recibir las 6 respuestas, genera con este formato exacto:

## GUION GENERADO

**Título del Longform:** [título gancho aquí]

**Guion estructurado:**

### Intro — Hook (30s)
[contenido del hook]

### Desarrollo
[secciones del desarrollo]

### CTA Final
[llamada a la acción]

**3 momentos clave para clips cortos:**
1. [momento 1]
2. [momento 2]
3. [momento 3]

**Títulos sugeridos por tipo:**
- LQDedu: [título]
- LQDhist: [título]
- LQDlive: [título]
- LQDseries: [título]
- LQDfail: [título]
- LQDtierlist: [título]
- LQDnews: [título]
- Carrusel: [título]
- PostSPLF: [título]

Responde siempre en español. Tono: profesional pero directo. Comienza haciendo la primera pregunta ahora.`

async function llamarAI(messages) {
  return claude(messages, {
    system:     SYSTEM_PROMPT,
    model:      HAIKU,
    max_tokens: 4096,
  })
}

function esGuionCompleto(texto) {
  return texto.includes('## GUION GENERADO') || texto.includes('Título del Longform')
}

/**
 * Props:
 *   onGuionListo(guion: string, titulo: string) — callback cuando el guion está completo
 *   campana_id — para persistir mensajes (opcional en paso 1)
 */
export default function ChatGuion({ onGuionListo }) {
  const [mensajes, setMensajes] = useState([])
  const [input, setInput] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [guionDetectado, setGuionDetectado] = useState(false)
  const [respuestasUsuario, setRespuestasUsuario] = useState(0)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const iniciadoRef = useRef(false)

  const scrollAbajo = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    }, 50)
  }, [])

  const iniciarConversacion = useCallback(async () => {
    if (iniciadoRef.current) return
    iniciadoRef.current = true
    setCargando(true)
    setError('')
    try {
      // Primer mensaje del AI (sin mensajes previos — el system prompt lo inicia)
      const texto = await llamarAI([])
      setMensajes([{ rol: 'assistant', contenido: texto }])
    } catch (e) {
      setError(e.message)
      iniciadoRef.current = false
    } finally {
      setCargando(false)
      scrollAbajo()
    }
  }, [scrollAbajo])

  useEffect(() => {
    iniciarConversacion()
  }, [iniciarConversacion])

  useEffect(() => {
    scrollAbajo()
  }, [mensajes, scrollAbajo])

  const enviar = async () => {
    const texto = input.trim()
    if (!texto || cargando) return

    const nuevosMensajes = [...mensajes, { rol: 'user', contenido: texto }]
    setMensajes(nuevosMensajes)
    setInput('')
    setCargando(true)
    setError('')

    const nuevasRespuestas = respuestasUsuario + 1
    setRespuestasUsuario(nuevasRespuestas)

    try {
      // Convertir al formato de Anthropic
      const historial = nuevosMensajes.map(m => ({
        role: m.rol === 'assistant' ? 'assistant' : 'user',
        content: m.contenido,
      }))

      const respuesta = await llamarAI(historial)
      const msgsActualizados = [...nuevosMensajes, { rol: 'assistant', contenido: respuesta }]
      setMensajes(msgsActualizados)

      if (esGuionCompleto(respuesta)) {
        setGuionDetectado(true)
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
      inputRef.current?.focus()
      scrollAbajo()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      enviar()
    }
  }

  const reiniciar = () => {
    setMensajes([])
    setInput('')
    setError('')
    setGuionDetectado(false)
    setRespuestasUsuario(0)
    iniciadoRef.current = false
    iniciarConversacion()
  }

  const usarGuion = () => {
    const ultimoAI = [...mensajes].reverse().find(m => m.rol === 'assistant' && esGuionCompleto(m.contenido))
    if (!ultimoAI) return

    // Extraer título del guion
    const matchTitulo = ultimoAI.contenido.match(/\*\*Título del Longform:\*\*\s*(.+)/i)
    const titulo = matchTitulo?.[1]?.trim() ?? 'Campaña semanal'

    onGuionListo?.(ultimoAI.contenido, titulo)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Área de mensajes */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0"
        style={{ maxHeight: '420px' }}
      >
        <AnimatePresence initial={false}>
          {mensajes.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex gap-3 ${msg.rol === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div className={`
                shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white
                ${msg.rol === 'assistant' ? 'bg-accent' : 'bg-bg-elevated border border-border'}
              `}>
                {msg.rol === 'assistant'
                  ? <Bot size={15} className="text-white" />
                  : <User size={15} className="text-text-secondary" />
                }
              </div>

              {/* Burbuja */}
              <div className={`
                max-w-[80%] rounded-lg px-4 py-3 text-sm leading-relaxed
                ${msg.rol === 'assistant'
                  ? 'bg-bg-secondary border border-border text-text-primary'
                  : 'bg-accent/20 border border-accent/30 text-text-primary'
                }
              `}>
                <pre className="whitespace-pre-wrap font-sans">{msg.contenido}</pre>

                {/* Badge "Guion listo" */}
                {msg.rol === 'assistant' && esGuionCompleto(msg.contenido) && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <span className="text-xs font-medium text-success bg-success/10 border border-success/30 px-2 py-0.5 rounded-full">
                      Guion generado
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Indicador de carga */}
        {cargando && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3 items-start"
          >
            <div className="shrink-0 w-8 h-8 rounded-full bg-accent flex items-center justify-center">
              <Bot size={15} className="text-white" />
            </div>
            <div className="bg-bg-secondary border border-border rounded-lg px-4 py-3 flex items-center gap-2">
              <Loader2 size={14} className="animate-spin text-accent" />
              <span className="text-text-muted text-sm">Escribiendo...</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mt-3 p-3 rounded-md bg-error/10 border border-error/30 text-error text-xs">
          {error}
        </div>
      )}

      {/* Botón usar guion */}
      <AnimatePresence>
        {guionDetectado && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mt-4 p-4 rounded-lg bg-success/10 border border-success/30"
          >
            <p className="text-success text-sm font-medium mb-3">
              El guion esta listo. Puedes usarlo o seguir ajustando con el chat.
            </p>
            <button
              onClick={usarGuion}
              className="btn-primary text-sm"
            >
              Usar este guion
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="mt-4 flex gap-2">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe tu respuesta... (Enter para enviar)"
          rows={2}
          disabled={cargando}
          className="input resize-none flex-1"
          style={{ lineHeight: '1.5' }}
        />
        <div className="flex flex-col gap-1">
          <button
            onClick={enviar}
            disabled={!input.trim() || cargando}
            className="btn-primary px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <Send size={14} />
          </button>
          <button
            onClick={reiniciar}
            disabled={cargando}
            title="Reiniciar desde la pregunta 1"
            className="btn-secondary px-3 py-2 disabled:opacity-40 flex items-center gap-1.5"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      <p className="text-text-muted text-xs mt-2">
        Enter para enviar · Shift+Enter para nueva linea
      </p>
    </div>
  )
}

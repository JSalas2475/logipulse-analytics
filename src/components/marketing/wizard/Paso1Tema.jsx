import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, ChevronRight } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext'

import { claude, withEmpresaContext } from '../../../lib/claude'

/* ── Etapas del chat ─────────────────────────── */
const ETAPAS = ['tema', 'contexto', 'audiencia', 'objetivo', 'semana', 'confirmacion']

const CHIPS_FIJOS = {
  tema:      ['Ventas B2B', 'Estrategia empresarial', 'Marketing digital', 'Operaciones', 'Finanzas', 'Otro'],
  contexto:  ['No por ahora', 'Tendencia del momento', 'Caso de cliente', 'Noticia reciente'],
  audiencia: ['Directores y C-Level', 'Emprendedores', 'Managers', 'Equipo de ventas', 'Equipo de marketing', 'Varios perfiles'],
  objetivo:  ['Motivados a tomar acción', 'Más informados', 'Identificados con el problema', 'Con una solución clara'],
}

/* ── Helpers de fecha ────────────────────────── */
function getLunes(fecha) {
  const d = new Date(fecha)
  if (isNaN(d)) return new Date().toISOString().split('T')[0]
  const dia = d.getDay()
  d.setDate(d.getDate() - dia + (dia === 0 ? -6 : 1))
  d.setHours(0, 0, 0, 0)
  return d.toISOString().split('T')[0]
}

function getSemanasChips() {
  const hoy   = new Date()
  const names = ['Esta semana', 'Próxima semana', 'En 2 semanas']
  return names.map((name, i) => {
    const d   = new Date(hoy)
    d.setDate(hoy.getDate() + i * 7)
    const iso = getLunes(d)
    const fmt = new Date(iso).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })
    return { label: `${name} (${fmt})`, value: iso }
  })
}

function siguienteEtapa(etapa) {
  const idx = ETAPAS.indexOf(etapa)
  return ETAPAS[Math.min(idx + 1, ETAPAS.length - 1)]
}

function generarResumen(ctx) {
  return [
    'Esto es lo que entendí:',
    '',
    `Tema: ${ctx.tema}`,
    `Contexto: ${ctx.contexto ?? 'Sin contexto adicional'}`,
    `Audiencia: ${ctx.audiencia}`,
    `Objetivo: ${ctx.objetivo}`,
    `Semana: ${ctx.semanaLabel}`,
    '',
    '¿Generamos el guion con esto?',
  ].join('\n')
}

/* ── Sub-componentes ─────────────────────────── */
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3.5">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="w-2 h-2 rounded-full bg-text-muted block"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{ duration: 0.75, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

function BurbujaAI({ contenido }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-start gap-3"
    >
      {/* Avatar */}
      <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5">
        F
      </div>
      {/* Bubble */}
      <div className="bg-bg-tertiary border border-border rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-text-primary whitespace-pre-line max-w-[75%]">
        {contenido}
      </div>
    </motion.div>
  )
}

function BurbujaUsuario({ contenido }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex justify-end"
    >
      <div className="bg-accent text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm max-w-[70%] whitespace-pre-line">
        {contenido}
      </div>
    </motion.div>
  )
}

/* ── localStorage helpers ────────────────────── */
const getChatKey = (empresaId) => `lf_chat_${empresaId ?? 'global'}`

function loadChatState(key) {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {}
  return null
}

/* ── Componente principal ────────────────────── */
export default function Paso1Tema({ onNext }) {
  const { session } = useAuth()
  const empresaId   = session?.empresa_id ?? null
  const STORAGE_KEY = getChatKey(empresaId)
  const SEMANAS_CHIPS = getSemanasChips()

  const savedState = loadChatState(STORAGE_KEY)

  const [mensajes, setMensajes] = useState(() => savedState?.mensajes ?? [])
  const [input, setInput]       = useState('')
  const [cargando, setCargando] = useState(false)
  const [etapa, setEtapa]       = useState(() => savedState?.etapa ?? 'tema')
  const [ctx, setCtx]           = useState(() => savedState?.ctx ?? {
    tema: null, contexto: null, audiencia: null,
    objetivo: null, semana: null, semanaLabel: null,
  })
  const [mostrarDatePicker, setMostrarDatePicker] = useState(false)
  const [datePickerVal, setDatePickerVal]         = useState('')
  const endRef = useRef(null)

  /* Mensaje de bienvenida — solo si no hay estado guardado */
  useEffect(() => {
    if (mensajes.length === 0) {
      setMensajes([{
        rol: 'ai',
        contenido: 'Hola. Vamos a definir el contenido de esta semana.\n¿Cuál es el tema principal del video Longform?',
      }])
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  /* Persistir en localStorage al cambiar mensajes, etapa o ctx */
  useEffect(() => {
    if (mensajes.length === 0) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ mensajes, etapa, ctx }))
    } catch {}
  }, [mensajes, etapa, ctx, STORAGE_KEY])

  /* Auto-scroll al último mensaje */
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes, cargando])

  /* ── Chips que aplican en la etapa actual ── */
  const chipsActuales = () => {
    if (etapa === 'semana') return [...SEMANAS_CHIPS.map(s => s.label), 'Otra fecha']
    return CHIPS_FIJOS[etapa] ?? []
  }

  /* ── Llamada a Groq para respuesta de transición ── */
  const llamarClaude = async (historial, nuevoCtx, proxEtapa) => {
    const base = `Eres un estratega de contenido B2B que ayuda a definir el tema semanal de un video longform.
Llevas una conversación breve y directa. Máximo 2 oraciones por respuesta.
Contexto acumulado: ${JSON.stringify(nuevoCtx)}
Siguiente información a pedir: ${proxEtapa}
Genera SOLO la transición natural + la siguiente pregunta. Sin emojis. Sin saludos. Directo al punto.`

    const messages = historial.map(m => ({
      role:    m.rol === 'ai' ? 'assistant' : 'user',
      content: m.contenido,
    }))

    return claude(messages, { system: withEmpresaContext(base, session?.contexto_ia), max_tokens: 120 })
  }

  /* ── Fallbacks si Claude falla ── */
  const FALLBACK = {
    contexto:     '¿Hay algún evento reciente, tendencia o caso real que quieras conectar con esto?',
    audiencia:    '¿A quién va principalmente dirigido este video?',
    objetivo:     '¿Cómo quieres que se sienta la audiencia al terminar el video?',
    semana:       '¿Para qué semana es este contenido?',
    confirmacion: '',
  }

  /* ── Manejar envío de mensaje ── */
  const handleEnviar = async (texto, semanaISO = null) => {
    const textoTrimmed = texto?.trim()
    if (!textoTrimmed || cargando) return

    const msgUsuario   = { rol: 'usuario', contenido: textoTrimmed }
    const nuevosMsgs   = [...mensajes, msgUsuario]
    setMensajes(nuevosMsgs)
    setInput('')
    setMostrarDatePicker(false)
    setCargando(true)

    /* Actualizar contexto acumulado */
    const nuevoCtx = { ...ctx }
    switch (etapa) {
      case 'tema':      nuevoCtx.tema       = textoTrimmed;                                      break
      case 'contexto':  nuevoCtx.contexto   = textoTrimmed === 'No por ahora' ? null : textoTrimmed; break
      case 'audiencia': nuevoCtx.audiencia  = textoTrimmed;                                      break
      case 'objetivo':  nuevoCtx.objetivo   = textoTrimmed;                                      break
      case 'semana': {
        nuevoCtx.semana      = semanaISO ?? getLunes(new Date())
        nuevoCtx.semanaLabel = textoTrimmed
        break
      }
      case 'ajuste': {
        // Petición de ajuste libre — Groq actualiza el contexto
        try {
          const raw = await claude(
            [{ role: 'user', content: textoTrimmed }],
            {
              max_tokens: 200,
              system: `Devuelve SOLO un JSON con los campos actualizados (tema, contexto, audiencia, objetivo, semanaLabel). Contexto actual: ${JSON.stringify(nuevoCtx)}. Sin texto adicional.`,
            },
          )
          const patch = JSON.parse(raw.replace(/```json|```/g, '').trim())
          Object.assign(nuevoCtx, patch)
        } catch { /* mantiene ctx sin cambios si falla el parse */ }
        break
      }
    }
    setCtx(nuevoCtx)

    const proxEtapa = etapa === 'ajuste' ? 'confirmacion' : siguienteEtapa(etapa)

    if (proxEtapa === 'confirmacion') {
      setMensajes(prev => [...prev, {
        rol:            'ai',
        contenido:      generarResumen(nuevoCtx),
        esConfirmacion: true,
      }])
      setEtapa('confirmacion')
      setCargando(false)
      return
    }

    /* Llamar a Claude para la respuesta de transición */
    try {
      const respuesta = await llamarClaude(nuevosMsgs, nuevoCtx, proxEtapa)
      setMensajes(prev => [...prev, { rol: 'ai', contenido: respuesta ?? FALLBACK[proxEtapa] }])
    } catch {
      setMensajes(prev => [...prev, { rol: 'ai', contenido: FALLBACK[proxEtapa] }])
    }

    setEtapa(proxEtapa)
    setCargando(false)
  }

  /* ── Click en chip ── */
  const handleChip = (chip) => {
    if (chip === 'Otra fecha') { setMostrarDatePicker(true); return }
    if (etapa === 'semana') {
      const semanaObj = SEMANAS_CHIPS.find(s => s.label === chip)
      handleEnviar(chip, semanaObj?.value ?? getLunes(new Date()))
    } else {
      handleEnviar(chip)
    }
  }

  /* ── Confirmar date picker ── */
  const handleDatePickerOk = () => {
    if (!datePickerVal) return
    const iso   = getLunes(datePickerVal + 'T12:00:00')
    const label = new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
    handleEnviar(`Semana del ${label}`, iso)
    setDatePickerVal('')
  }

  /* ── Ajustar resumen ── */
  const handleAjustar = () => {
    setEtapa('ajuste')
    setMensajes(prev => [...prev, {
      rol:      'ai',
      contenido: '¿Qué quieres cambiar? Puedes decirme directamente el punto y el nuevo valor.',
    }])
  }

  /* ── Generar guion → avanzar al paso 2 ── */
  const handleGenerarGuion = () => {
    onNext({
      semana_inicio: ctx.semana ?? getLunes(new Date()),
      tema:          ctx.tema   ?? '',
      contexto:      JSON.stringify(ctx),
      audiencia:     ctx.audiencia ? [ctx.audiencia] : [],
    })
  }

  const chips        = chipsActuales()
  const mostrarInput = etapa !== 'confirmacion'
  const mostrarChips = !cargando && mostrarInput && chips.length > 0 && !mostrarDatePicker

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ── */}
      <div className="px-6 py-4 border-b border-border bg-bg-secondary shrink-0 flex items-center justify-between">
        <h3 className="text-base font-semibold text-text-primary">
          Definamos el tema de esta semana
        </h3>
        <span className="text-xs text-text-muted">Paso 1 de 4</span>
      </div>

      {/* ── Mensajes ── */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 min-h-0">
        <AnimatePresence initial={false}>
          {mensajes.map((m, i) => (
            <div key={i} className="space-y-0">
              {m.rol === 'ai'
                ? <BurbujaAI contenido={m.contenido} />
                : <BurbujaUsuario contenido={m.contenido} />
              }

              {/* Botones de confirmación */}
              {m.esConfirmacion && etapa === 'confirmacion' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="flex gap-3 mt-4 ml-11"
                >
                  <button
                    type="button"
                    onClick={handleAjustar}
                    className="btn-secondary text-sm"
                  >
                    Ajustar algo
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerarGuion}
                    className="btn-primary text-sm flex items-center gap-2"
                  >
                    Generar guion <ChevronRight size={14} />
                  </button>
                </motion.div>
              )}
            </div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        <AnimatePresence>
          {cargando && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5">
                F
              </div>
              <div className="bg-bg-tertiary border border-border rounded-2xl rounded-tl-sm">
                <TypingIndicator />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={endRef} />
      </div>

      {/* ── Date picker ── */}
      <AnimatePresence>
        {mostrarDatePicker && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="px-6 pb-2 flex items-center gap-2 shrink-0"
          >
            <input
              type="date"
              className="input text-sm"
              value={datePickerVal}
              onChange={e => setDatePickerVal(e.target.value)}
            />
            <button onClick={handleDatePickerOk} disabled={!datePickerVal} className="btn-primary text-sm">
              Confirmar
            </button>
            <button onClick={() => setMostrarDatePicker(false)} className="btn-secondary text-sm">
              Cancelar
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Chips de opciones rápidas ── */}
      <AnimatePresence>
        {mostrarChips && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-6 pb-2 flex flex-wrap gap-2 shrink-0"
          >
            {chips.map(chip => (
              <button
                key={chip}
                type="button"
                onClick={() => handleChip(chip)}
                className="px-3 py-1.5 rounded-full text-xs font-medium border border-border bg-bg-secondary text-text-secondary hover:border-accent hover:text-accent transition-colors"
              >
                {chip}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input bar ── */}
      {mostrarInput && (
        <div className="px-6 py-4 border-t border-border bg-bg-secondary shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              className="input flex-1 text-sm"
              placeholder="Escribe aquí…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleEnviar(input)}
              disabled={cargando}
            />
            <button
              type="button"
              onClick={() => handleEnviar(input)}
              disabled={cargando || !input.trim()}
              className="btn-primary px-3 disabled:opacity-50"
            >
              {cargando
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin block" />
                : <Send size={15} />
              }
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

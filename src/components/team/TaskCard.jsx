import { motion } from 'framer-motion'
import { Calendar, MoreHorizontal, Trash2, CheckSquare, GraduationCap, ExternalLink, Link as LinkIcon, ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { PRIORIDADES, ESTADOS } from '../../lib/pendientesStorage'
import AvatarStack from './AvatarStack'

const PRIORIDAD_TONE = {
  urgent: 'pink',
  high:   'peach',
  medium: 'yellow',
  low:    'mint',
}

const TONE_FILL = {
  lavender: '#7C72E0',
  blue:     '#4A86E8',
  yellow:   '#E0A800',
  mint:     '#4FB07E',
  pink:     '#E15B7C',
  peach:    '#D87038',
}

function fechaCorta(iso) {
  if (!iso) return null
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}

function esVencido(iso, estado) {
  if (!iso || estado === 'completado') return false
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
  return new Date(iso + 'T00:00:00') < hoy
}

/**
 * TaskCard — con checklist y barra de progreso al pie.
 *
 * Props:
 *   tarea           — pendiente con subtareas: [{id, titulo, completado}]
 *   asignados       — array de usuarios resueltos
 *   onClick / onDelete / onDragStart / onDragEnd / onToggleSubtarea
 */
export default function TaskCard({
  tarea,
  asignados = [],
  draggedCardId,            // id de la card siendo arrastrada actualmente (cualquier card del board)
  onClick,
  onDelete,
  onDragStart,
  onDragEnd,
  onToggleSubtarea,
  onReorder,                // (draggedId, targetEstado, targetCardId, 'above'|'below')
}) {
  const [dragging, setDragging]           = useState(false)
  const [menuOpen, setMenuOpen]           = useState(false)
  const [linksMenuOpen, setLinksMenuOpen] = useState(false)
  const [linksMenuPos, setLinksMenuPos]   = useState({ top: 0, left: 0 })
  // Indicador de drop dentro de esta card: 'above' | 'below' | null
  const [dropIndicator, setDropIndicator] = useState(null)
  const linksBtnRef                       = useRef(null)

  // Cerrar dropdown de links si el user hace scroll (la posición fija quedaría desfasada)
  useEffect(() => {
    if (!linksMenuOpen) return
    const close = () => setLinksMenuOpen(false)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    const onKey = (e) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [linksMenuOpen])

  const estadoInfo = ESTADOS.find(e => e.value === tarea.estado)
  const prioInfo   = PRIORIDADES.find(p => p.value === tarea.prioridad)
  const prioTone   = PRIORIDAD_TONE[tarea.prioridad] ?? 'yellow'
  const overdue    = esVencido(tarea.fecha, tarea.estado)

  // Checklist
  const subtareas    = Array.isArray(tarea.subtareas) ? tarea.subtareas : []
  const totalSub     = subtareas.length
  const completedSub = subtareas.filter(s => s.completado).length
  const progresoPct  = totalSub > 0 ? Math.round((completedSub / totalSub) * 100) : 0
  const fillColor    = TONE_FILL[estadoInfo?.tone] ?? TONE_FILL.lavender

  const handleDragStart = (e) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', tarea.id)
    setDragging(true)
    onDragStart?.(tarea)
  }

  const handleDragEnd = (e) => {
    setDragging(false)
    setDropIndicator(null)

    // Workaround browser quirk: cuando el drag reordena el DOM, el mouse no
    // se movió en pantalla pero la card SÍ cambió de posición → el browser
    // deja el :hover y el whileHover de framer pegados en la card vieja.
    // Forzamos re-evaluación desactivando pointer-events por 1 frame: cuando
    // se reactivan, el browser hace hit-testing fresco y el hover se quita
    // solo (o se aplica a la card que SÍ está bajo el cursor real).
    const node = e?.currentTarget
    if (node && node.style) {
      const prev = node.style.pointerEvents
      node.style.pointerEvents = 'none'
      requestAnimationFrame(() => {
        // Doble RAF para esperar al re-layout completo
        requestAnimationFrame(() => {
          if (node) node.style.pointerEvents = prev
        })
      })
    }

    onDragEnd?.(tarea)
  }

  // ─── Drop target dentro de la card (para reorder) ─────────────
  // Si la card arrastrada es ESTA misma, no nos ofrecemos como target.
  const isSelfDrag = draggedCardId && draggedCardId === tarea.id

  const handleCardDragOver = (e) => {
    if (isSelfDrag || !onReorder) return
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'
    // Detectar si el cursor está en la mitad superior o inferior de la card
    const rect    = e.currentTarget.getBoundingClientRect()
    const midY    = rect.top + rect.height / 2
    const next    = e.clientY < midY ? 'above' : 'below'
    setDropIndicator(prev => prev === next ? prev : next)
  }

  const handleCardDragLeave = (e) => {
    // Solo limpiar si el cursor salió de la card completa
    if (e.currentTarget.contains(e.relatedTarget)) return
    setDropIndicator(null)
  }

  const handleCardDrop = (e) => {
    if (isSelfDrag || !onReorder) return
    e.preventDefault()
    e.stopPropagation()
    const draggedId = e.dataTransfer.getData('text/plain')
    const position  = dropIndicator ?? 'below'
    setDropIndicator(null)
    if (draggedId && draggedId !== tarea.id) {
      onReorder(draggedId, tarea.estado, tarea.id, position)
    }
  }

  const handleToggleSub = (e, subId) => {
    e.stopPropagation()
    onToggleSubtarea?.(tarea, subId)
  }

  return (
    <motion.div
      layout
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleCardDragOver}
      onDragLeave={handleCardDragLeave}
      onDrop={handleCardDrop}
      onClick={onClick}
      whileHover={{ y: -2 }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: dragging ? 0.4 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`
        rgb-glow-hover
        relative bg-bg-secondary border rounded-2xl p-4 cursor-grab
        transition-colors group select-none overflow-hidden
        ${dragging
          ? 'border-dashed border-accent shadow-hover'
          : 'border-border hover:border-border-strong shadow-xs'
        }
      `}
    >
      {/* Indicador de drop-position cuando se arrastra otra card sobre esta.
          Los pintamos dentro porque la card tiene overflow-hidden — bandas
          horizontales de 3px pegadas al top/bottom interno con glow accent. */}
      {dropIndicator === 'above' && (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-accent shadow-[0_0_10px_2px_rgba(82,39,255,0.7)] pointer-events-none z-10" />
      )}
      {dropIndicator === 'below' && (
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-accent shadow-[0_0_10px_2px_rgba(82,39,255,0.7)] pointer-events-none z-10" />
      )}
      {/* Pill estado + menú */}
      <div className="flex items-start justify-between mb-3">
        <span className={`chip chip-${estadoInfo?.tone ?? 'lavender'}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
          {estadoInfo?.label ?? tarea.estado}
        </span>

        <div className="relative">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setMenuOpen(o => !o) }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-all opacity-0 group-hover:opacity-100"
            aria-label="Más opciones"
          >
            <MoreHorizontal size={14} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); setMenuOpen(false) }} />
              <div className="absolute right-0 top-8 z-20 bg-bg-secondary border border-border rounded-xl shadow-card p-1 min-w-[140px]">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setMenuOpen(false); onDelete?.(tarea) }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-error hover:bg-error-bg transition-colors"
                >
                  <Trash2 size={13} />
                  Eliminar
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Título + descripción */}
      <div className="min-w-0 mb-3">
        <h3 className="text-text-primary font-semibold text-sm leading-tight">
          {tarea.titulo}
        </h3>
        {tarea.descripcion && (
          <p className="text-text-muted text-xs mt-1 line-clamp-2 leading-relaxed">
            {tarea.descripcion}
          </p>
        )}
      </div>

      {/* Badges + botones externos (Canvas / Jira / links manuales del user) */}
      {(() => {
        const linksArr  = Array.isArray(tarea.links) ? tarea.links.filter(Boolean) : []
        const hasCanvas = tarea.external_source === 'canvas'
        const hasJira   = tarea.external_source === 'jira'
        if (!hasCanvas && !hasJira && linksArr.length === 0) return null

        // Hostname limpio para mostrar en el menú (drive.google.com, notion.so, etc.)
        const hostOf = (url) => {
          try { return new URL(url).hostname.replace(/^www\./, '') }
          catch { return url }
        }
        const pathOf = (url) => {
          try {
            const u = new URL(url)
            return (u.pathname + u.search) || '/'
          } catch { return '' }
        }

        // Toggle del dropdown — calcula la posición fija del botón para
        // renderizar el menú via portal (escapa el overflow-hidden de la card).
        const toggleLinksMenu = (e) => {
          e.stopPropagation()
          if (!linksMenuOpen && linksBtnRef.current) {
            const r = linksBtnRef.current.getBoundingClientRect()
            // Anclamos top-left con un pequeño margen abajo del botón
            setLinksMenuPos({ top: r.bottom + 6, left: r.left })
          }
          setLinksMenuOpen(o => !o)
        }

        return (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(hasCanvas || hasJira) && (
              <a
                href={tarea.external_url ?? '#'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${
                  hasCanvas
                    ? 'bg-pastel-lavender text-tone-lavender hover:bg-tone-lavender hover:text-white'
                    : 'bg-pastel-pink text-tone-pink hover:bg-tone-pink hover:text-white'
                }`}
              >
                <GraduationCap size={11} strokeWidth={2.5} />
                {hasCanvas ? 'Ver en Canvas' : 'Ver en Jira'}
                <ExternalLink size={10} strokeWidth={2.5} />
              </a>
            )}

            {/* Caso 1 link: botón directo (sin menú) */}
            {linksArr.length === 1 && (
              <a
                href={linksArr[0]}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title={linksArr[0]}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-pastel-mint text-tone-mint hover:bg-tone-mint hover:text-white transition-colors"
              >
                <LinkIcon size={11} strokeWidth={2.5} />
                Abrir link
                <ExternalLink size={10} strokeWidth={2.5} />
              </a>
            )}

            {/* Caso 2+ links: botón con dropdown — el menú se renderiza via
                portal al body para escapar el overflow-hidden de la card. */}
            {linksArr.length > 1 && (
              <button
                ref={linksBtnRef}
                type="button"
                onClick={toggleLinksMenu}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-pastel-mint text-tone-mint hover:bg-tone-mint hover:text-white transition-colors"
              >
                <LinkIcon size={11} strokeWidth={2.5} />
                {linksArr.length} links
                <ChevronDown size={10} strokeWidth={2.5} className={`transition-transform ${linksMenuOpen ? 'rotate-180' : ''}`} />
              </button>
            )}

            {/* Portal del menú — fuera de la card, posicionado fixed bajo el botón */}
            {linksArr.length > 1 && linksMenuOpen && createPortal(
              <>
                {/* Backdrop full-screen para cerrar al clickear fuera */}
                <div
                  className="fixed inset-0 z-[60]"
                  onClick={(e) => { e.stopPropagation(); setLinksMenuOpen(false) }}
                />
                <div
                  role="menu"
                  className="fixed z-[61] bg-bg-secondary border border-border rounded-xl shadow-card p-1.5 w-[300px] max-h-[60vh] overflow-y-auto"
                  style={{ top: linksMenuPos.top, left: linksMenuPos.left }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <p className="text-text-muted text-[10px] px-2.5 py-1.5 uppercase tracking-wider font-semibold">
                    Abrir link
                  </p>
                  {linksArr.map((url, i) => (
                    <a
                      key={`${url}-${i}`}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => { e.stopPropagation(); setLinksMenuOpen(false) }}
                      title={url}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs hover:bg-bg-tertiary transition-colors group/link"
                    >
                      <LinkIcon size={12} strokeWidth={2.2} className="text-tone-mint shrink-0" />
                      <span className="flex-1 min-w-0">
                        <span className="text-text-primary font-semibold block truncate">{hostOf(url)}</span>
                        <span className="text-text-muted text-[10px] block truncate">{pathOf(url)}</span>
                      </span>
                      <ExternalLink size={11} strokeWidth={2.5} className="text-text-muted opacity-0 group-hover/link:opacity-100 shrink-0 transition-opacity" />
                    </a>
                  ))}
                </div>
              </>,
              document.body,
            )}
          </div>
        )
      })()}

      {/* Checklist preview (máx 3) */}
      {totalSub > 0 && (
        <div className="space-y-1.5 mb-3">
          {subtareas.slice(0, 3).map(s => (
            <button
              key={s.id}
              type="button"
              onClick={(e) => handleToggleSub(e, s.id)}
              className="w-full flex items-center gap-2 text-left group/sub"
            >
              <span
                className={`w-3.5 h-3.5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                  s.completado
                    ? 'bg-success border-success text-white'
                    : 'border-border-strong group-hover/sub:border-accent'
                }`}
              >
                {s.completado && <CheckSquare size={9} strokeWidth={3.5} />}
              </span>
              <span className={`text-xs leading-tight truncate ${
                s.completado ? 'text-text-muted line-through' : 'text-text-secondary'
              }`}>
                {s.titulo}
              </span>
            </button>
          ))}
          {totalSub > 3 && (
            <p className="text-text-muted text-[10px] pl-5">
              +{totalSub - 3} más...
            </p>
          )}
        </div>
      )}

      {/* Avatares + fecha + prioridad */}
      <div className="flex items-center justify-between gap-2">
        <AvatarStack miembros={asignados} max={3} size="md" />

        <div className="flex items-center gap-2">
          <div className={`inline-flex items-center gap-1 text-xs ${
            overdue ? 'text-error font-semibold' : 'text-text-muted'
          }`}>
            <Calendar size={11} />
            {tarea.fecha ? fechaCorta(tarea.fecha) : 'Sin fecha'}
          </div>
          {prioInfo && (
            <span className={`chip chip-${prioTone}`}>
              {prioInfo.label}
            </span>
          )}
        </div>
      </div>

      {/* Progress bar al pie (solo si hay subtareas) */}
      {totalSub > 0 && (
        <div className="mt-3 -mx-4 -mb-4">
          <div className="flex items-center justify-between text-[10px] px-4 pt-3 pb-1.5 text-text-muted">
            <span className="font-semibold">Progreso</span>
            <span className="tabular-nums font-semibold">{completedSub}/{totalSub} · {progresoPct}%</span>
          </div>
          <div className="h-1.5 bg-bg-tertiary overflow-hidden">
            <motion.div
              className="h-full"
              style={{ backgroundColor: fillColor }}
              initial={{ width: 0 }}
              animate={{ width: `${progresoPct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}
    </motion.div>
  )
}

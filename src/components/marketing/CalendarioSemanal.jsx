import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, CirclePlay, Briefcase, Camera, Globe, X } from 'lucide-react'
import { TIPO_CONFIG } from './PiezaCard'

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

const PLATAFORMA_ICONS = {
  youtube:   CirclePlay,
  linkedin:  Briefcase,
  instagram: Camera,
  facebook:  Globe,
}

function getLunesDeSemana(fecha) {
  const d = new Date(fecha)
  const dia = d.getDay()
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function addDays(fecha, dias) {
  const d = new Date(fecha)
  d.setDate(d.getDate() + dias)
  return d
}

function formatHora(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
}

function formatFechaCorta(date) {
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}

function esMismaFecha(d1, d2) {
  return d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
}

/**
 * Props:
 *   piezas       — array de piezas_contenido
 *   filtroPlataforma — 'all' | 'youtube' | 'linkedin' | 'instagram' | 'facebook'
 *   onPiezaClick — función(pieza) al hacer click
 *   semanaInicio — Date inicial (opcional, default = semana actual)
 */
export default function CalendarioSemanal({ piezas = [], filtroPlataforma = 'all', onPiezaClick, semanaInicio }) {
  const [lunesActual, setLunesActual] = useState(() =>
    semanaInicio ? getLunesDeSemana(semanaInicio) : getLunesDeSemana(new Date())
  )
  const [piezaSeleccionada, setPiezaSeleccionada] = useState(null)

  const semanaLabel = () => {
    const dom = addDays(lunesActual, 6)
    return `${formatFechaCorta(lunesActual)} — ${formatFechaCorta(dom)}`
  }

  const irSemanaAnterior = () => setLunesActual(prev => addDays(prev, -7))
  const irSemanaSiguiente = () => setLunesActual(prev => addDays(prev, 7))

  const diasDeLaSemana = Array.from({ length: 7 }, (_, i) => addDays(lunesActual, i))

  const piezasFiltradas = filtroPlataforma === 'all'
    ? piezas
    : piezas.filter(p => p.plataformas?.includes(filtroPlataforma))

  const piezasPorDia = (dia) =>
    piezasFiltradas.filter(p => {
      if (!p.fecha_publicacion) return false
      return esMismaFecha(new Date(p.fecha_publicacion), dia)
    }).sort((a, b) => new Date(a.fecha_publicacion) - new Date(b.fecha_publicacion))

  const abrirDetalle = (pieza) => {
    setPiezaSeleccionada(pieza)
    onPiezaClick?.(pieza)
  }

  return (
    <div className="space-y-4">
      {/* Navegación de semana */}
      <div className="flex items-center justify-between">
        <button
          onClick={irSemanaAnterior}
          className="p-2 rounded-md hover:bg-bg-tertiary transition-colors text-text-muted hover:text-text-primary"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="text-center">
          <p className="text-text-primary font-semibold text-sm">{semanaLabel()}</p>
        </div>

        <button
          onClick={irSemanaSiguiente}
          className="p-2 rounded-md hover:bg-bg-tertiary transition-colors text-text-muted hover:text-text-primary"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Grid del calendario */}
      <div className="grid grid-cols-7 gap-1.5">
        {/* Cabeceras de días */}
        {diasDeLaSemana.map((dia, i) => {
          const esHoy = esMismaFecha(dia, new Date())
          return (
            <div key={i} className="text-center">
              <p className={`text-xs font-medium mb-1 ${esHoy ? 'text-accent' : 'text-text-muted'}`}>
                {DIAS_SEMANA[i]}
              </p>
              <p className={`
                text-xs w-6 h-6 rounded-full mx-auto flex items-center justify-center
                ${esHoy ? 'bg-accent text-white font-bold' : 'text-text-secondary'}
              `}>
                {dia.getDate()}
              </p>
            </div>
          )
        })}

        {/* Celdas de contenido */}
        {diasDeLaSemana.map((dia, i) => {
          const piezasDia = piezasPorDia(dia)
          return (
            <div
              key={i}
              className="min-h-[120px] rounded-md bg-bg-secondary border border-border p-1.5 space-y-1"
            >
              {piezasDia.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <span className="text-text-disabled text-[10px]">—</span>
                </div>
              ) : (
                piezasDia.map((pieza, j) => {
                  const cfg = TIPO_CONFIG[pieza.tipo] ?? TIPO_CONFIG.LQDedu
                  const plat = pieza.plataformas?.[0]
                  const PIco = plat ? PLATAFORMA_ICONS[plat] : null
                  return (
                    <motion.button
                      key={pieza.id ?? j}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => abrirDetalle(pieza)}
                      className={`
                        w-full text-left rounded px-1.5 py-1 border transition-all
                        hover:scale-[1.02] hover:shadow-sm
                        ${cfg.bg} ${cfg.border}
                      `}
                    >
                      <div className="flex items-center gap-1 mb-0.5">
                        {PIco && <PIco size={9} style={{ color: cfg.color }} />}
                        <span
                          className="text-[10px] font-bold truncate"
                          style={{ color: cfg.color }}
                        >
                          {cfg.label}
                        </span>
                      </div>
                      {pieza.titulo && (
                        <p className="text-[9px] text-text-muted truncate leading-tight">
                          {pieza.titulo}
                        </p>
                      )}
                      <p className="text-[9px] text-text-disabled mt-0.5">
                        {formatHora(pieza.fecha_publicacion)}
                      </p>
                    </motion.button>
                  )
                })
              )}
            </div>
          )
        })}
      </div>

      {/* Drawer de detalle de pieza */}
      <AnimatePresence>
        {piezaSeleccionada && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-4 bottom-4 z-50 md:max-w-sm md:right-4 md:left-auto md:inset-x-auto"
          >
            <div className="card shadow-modal">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded"
                    style={{
                      color: (TIPO_CONFIG[piezaSeleccionada.tipo] ?? TIPO_CONFIG.LQDedu).color,
                      backgroundColor: `${(TIPO_CONFIG[piezaSeleccionada.tipo] ?? TIPO_CONFIG.LQDedu).color}20`,
                    }}
                  >
                    {(TIPO_CONFIG[piezaSeleccionada.tipo] ?? TIPO_CONFIG.LQDedu).label}
                  </span>
                  {piezaSeleccionada.titulo && (
                    <span className="text-text-primary text-sm font-medium">{piezaSeleccionada.titulo}</span>
                  )}
                </div>
                <button
                  onClick={() => setPiezaSeleccionada(null)}
                  className="text-text-muted hover:text-text-primary transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {piezaSeleccionada.plataformas?.length > 0 && (
                <div className="flex gap-2 mb-3">
                  {piezaSeleccionada.plataformas.map(p => {
                    const PIco = PLATAFORMA_ICONS[p]
                    return PIco ? (
                      <div key={p} className="flex items-center gap-1 text-xs text-text-secondary">
                        <PIco size={12} />
                        <span>{p}</span>
                      </div>
                    ) : null
                  })}
                </div>
              )}

              {piezaSeleccionada.fecha_publicacion && (
                <p className="text-text-muted text-xs mb-3">
                  {new Date(piezaSeleccionada.fecha_publicacion).toLocaleString('es-MX', {
                    weekday: 'long', day: 'numeric', month: 'long',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              )}

              {piezaSeleccionada.caption && (
                <p className="text-text-secondary text-xs leading-relaxed line-clamp-3">
                  {piezaSeleccionada.caption}
                </p>
              )}

              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
                <span className={`
                  text-xs px-2 py-0.5 rounded-full border
                  ${piezaSeleccionada.estado === 'publicado'
                    ? 'bg-success/15 text-success border-success/30'
                    : piezaSeleccionada.estado === 'listo'
                    ? 'bg-info/15 text-info border-info/30'
                    : piezaSeleccionada.estado === 'error'
                    ? 'bg-error/15 text-error border-error/30'
                    : 'bg-bg-tertiary text-text-secondary border-border'
                  }
                `}>
                  {piezaSeleccionada.estado}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

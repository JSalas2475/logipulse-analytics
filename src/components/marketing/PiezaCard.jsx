import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  CirclePlay, Briefcase, Camera, Globe,
  Calendar, Edit2, Send, CheckCircle, Loader2
} from 'lucide-react'
import Badge from '../ui/Badge'

export const TIPO_CONFIG = {
  longform:    { label: 'Longform',    color: '#F59E0B', bg: 'bg-warning/15',  border: 'border-warning/40'  },
  LQDedu:      { label: 'LQDedu',      color: '#3B82F6', bg: 'bg-info/15',     border: 'border-info/40'     },
  LQDhist:     { label: 'LQDhist',     color: '#8B5CF6', bg: 'bg-purple-500/15', border: 'border-purple-500/40' },
  LQDlive:     { label: 'LQDlive',     color: '#22C55E', bg: 'bg-success/15',  border: 'border-success/40'  },
  LQDseries:   { label: 'LQDseries',   color: '#F97316', bg: 'bg-orange-500/15', border: 'border-orange-500/40' },
  LQDfail:     { label: 'LQDfail',     color: '#EF4444', bg: 'bg-error/15',    border: 'border-error/40'    },
  LQDtierlist: { label: 'LQDtierlist', color: '#EAB308', bg: 'bg-yellow-500/15', border: 'border-yellow-500/40' },
  LQDnews:     { label: 'LQDnews',     color: '#6B7280', bg: 'bg-bg-tertiary', border: 'border-border'      },
  Carrusel:    { label: 'Carrusel',    color: '#EC4899', bg: 'bg-pink-500/15', border: 'border-pink-500/40' },
  PostSPLF:    { label: 'PostSPLF',    color: '#06B6D4', bg: 'bg-cyan-500/15', border: 'border-cyan-500/40' },
}

const ESTADO_CONFIG = {
  pendiente:  { label: 'Pendiente',          variant: 'default'  },
  listo:      { label: 'Listo',              variant: 'info'     },
  publicado:  { label: 'Publicado',          variant: 'success'  },
  error:      { label: 'Error',              variant: 'error'    },
}

const PLATAFORMA_ICONS = {
  youtube:   CirclePlay,
  linkedin:  Briefcase,
  instagram: Camera,
  facebook:  Globe,
}

function formatFecha(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })
    + ' · ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Props:
 *   pieza        — objeto pieza_contenido
 *   onEditar     — función(pieza) para abrir editor
 *   onPublicar   — función(pieza) para publicar/enviar a n8n
 *   publicando   — boolean
 */
export default function PiezaCard({ pieza, onEditar, onPublicar, publicando = false }) {
  const tipo = TIPO_CONFIG[pieza.tipo] ?? TIPO_CONFIG.LQDedu
  const estado = ESTADO_CONFIG[pieza.estado] ?? ESTADO_CONFIG.pendiente

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`
        rounded-lg border p-4 transition-colors hover:border-accent/30
        ${tipo.bg} ${tipo.border}
      `}
    >
      {/* Header: tipo + estado */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold"
            style={{ color: tipo.color, backgroundColor: `${tipo.color}20` }}
          >
            {tipo.label}
          </span>
          {pieza.titulo && (
            <span className="text-text-primary text-sm font-medium truncate max-w-[180px]">
              {pieza.titulo}
            </span>
          )}
        </div>
        <Badge label={estado.label} variant={estado.variant} />
      </div>

      {/* Plataformas */}
      {pieza.plataformas?.length > 0 && (
        <div className="flex items-center gap-1.5 mb-3">
          {pieza.plataformas.map(p => {
            const PIco = PLATAFORMA_ICONS[p]
            return PIco ? (
              <div
                key={p}
                title={p}
                className="w-6 h-6 rounded flex items-center justify-center bg-bg-primary/50"
              >
                <PIco size={13} className="text-text-secondary" />
              </div>
            ) : null
          })}
        </div>
      )}

      {/* Fecha programada */}
      <div className="flex items-center gap-1.5 text-xs text-text-muted mb-3">
        <Calendar size={11} />
        <span>{formatFecha(pieza.fecha_publicacion)}</span>
      </div>

      {/* Caption preview */}
      {pieza.caption && (
        <p className="text-text-secondary text-xs leading-relaxed mb-3 line-clamp-2">
          {pieza.caption}
        </p>
      )}

      {/* n8n execution id */}
      {pieza.n8n_execution_id && (
        <div className="flex items-center gap-1.5 text-xs text-success mb-3">
          <CheckCircle size={11} />
          <span>n8n: {pieza.n8n_execution_id.slice(0, 12)}...</span>
        </div>
      )}

      {/* Acciones */}
      <div className="flex items-center gap-2 pt-2 border-t border-border/40">
        <button
          onClick={() => onEditar?.(pieza)}
          className="flex items-center gap-1 text-xs text-text-muted hover:text-text-primary transition-colors"
        >
          <Edit2 size={11} />
          Editar
        </button>
        {pieza.estado === 'listo' && (
          <button
            onClick={() => onPublicar?.(pieza)}
            disabled={publicando}
            className="ml-auto flex items-center gap-1 text-xs text-accent hover:text-accent-hover transition-colors disabled:opacity-50"
          >
            {publicando
              ? <Loader2 size={11} className="animate-spin" />
              : <Send size={11} />
            }
            Enviar a n8n
          </button>
        )}
      </div>
    </motion.div>
  )
}

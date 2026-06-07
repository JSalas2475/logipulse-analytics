import { motion } from 'framer-motion'
import { CheckCircle } from 'lucide-react'
import { PLAT_META, fmtHora } from './constants'

export default function EventChip({ pieza, tiposMap, onClick }) {
  const cfg        = tiposMap?.[pieza.tipo] ?? { color: '#6B7280', label: pieza.tipo }
  const isLongform = pieza.tipo === 'longform'
  const hasFile    = !!pieza.archivo_url

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.15 }}
      type="button"
      onClick={onClick}
      className="w-full text-left px-2 py-1.5 rounded-md border text-xs hover:brightness-110 transition-all cursor-pointer"
      style={{
        borderColor: `${cfg.color}60`,
        backgroundColor: `${cfg.color}18`,
      }}
    >
      <div className="flex items-center justify-between gap-1 min-w-0">
        {/* Tipo + hora */}
        <span className="font-semibold truncate" style={{ color: cfg.color }}>
          {cfg.label}
        </span>
        <span className="text-text-muted shrink-0 text-[10px]">
          {fmtHora(pieza.fecha_publicacion)}
        </span>
      </div>

      {/* Plataformas + archivo status */}
      <div className="flex items-center gap-1 mt-0.5">
        {(pieza.plataformas ?? []).map(p => {
          const { Icon } = PLAT_META[p] ?? {}
          return Icon ? <Icon key={p} size={9} className="text-text-muted" /> : null
        })}
        <span className="ml-auto">
          {hasFile
            ? <CheckCircle size={9} className="text-green-500" />
            : <span className="w-2 h-2 rounded-full bg-text-muted/30 inline-block" />
          }
        </span>
      </div>
    </motion.button>
  )
}

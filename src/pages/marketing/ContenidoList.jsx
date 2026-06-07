import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, FolderOpen, Calendar, ChevronRight, Loader2 } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { getCampanas } from '../../lib/marketingStorage'

const ESTADO_VARIANT = {
  borrador:     'default',
  en_produccion:'info',
  publicando:   'warning',
  completada:   'success',
}

const ESTADO_LABEL = {
  borrador:     'Borrador',
  en_produccion:'En produccion',
  publicando:   'Publicando',
  completada:   'Completada',
}

export default function ContenidoList() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [campanas, setCampanas] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    if (!session?.empresa_id) { setCargando(false); return }
    getCampanas(session.empresa_id)
      .then(setCampanas)
      .finally(() => setCargando(false))
  }, [session?.empresa_id])

  const formatSemana = (fecha) => {
    if (!fecha) return '—'
    const d = new Date(fecha + 'T00:00:00')
    return d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  }

  return (
    <div className="p-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-text-primary mb-0.5">Campanas de contenido</h2>
          <p className="text-text-muted text-sm">Gestiona tus campanas semanales de contenido</p>
        </div>
        <button
          onClick={() => navigate('/mkt/contenido/nueva')}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} />
          Nueva campana
        </button>
      </div>

      {/* Lista */}
      {cargando ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={24} className="animate-spin text-accent" />
        </div>
      ) : campanas.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Sin campanas todavia"
          description="Crea tu primera campana semanal con el asistente de AI para generar el guion y el calendario de publicaciones."
          ctaLabel="Nueva campana"
          onCta={() => navigate('/mkt/contenido/nueva')}
        />
      ) : (
        <div className="space-y-3">
          {campanas.map((c, i) => (
            <motion.button
              key={c.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.2 }}
              onClick={() => navigate(`/mkt/contenido/${c.id}`)}
              className="w-full card text-left flex items-center gap-4 hover:border-accent/40 transition-all duration-200 group"
            >
              {/* Ícono */}
              <div className="shrink-0 w-10 h-10 rounded-md bg-accent/10 flex items-center justify-center">
                <FolderOpen size={18} className="text-accent" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-text-primary font-semibold text-sm truncate">{c.nombre}</p>
                  <Badge
                    label={ESTADO_LABEL[c.estado] ?? c.estado}
                    variant={ESTADO_VARIANT[c.estado] ?? 'default'}
                  />
                </div>
                <div className="flex items-center gap-3 text-xs text-text-muted">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} />
                    {formatSemana(c.semana_inicio)}
                  </span>
                  {c.tema_principal && (
                    <span className="truncate max-w-[200px]">{c.tema_principal}</span>
                  )}
                </div>
              </div>

              {/* Flecha */}
              <ChevronRight
                size={16}
                className="text-text-muted group-hover:text-accent transition-colors shrink-0"
              />
            </motion.button>
          ))}
        </div>
      )}
    </div>
  )
}

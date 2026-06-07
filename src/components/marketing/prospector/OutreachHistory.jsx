import { useEffect, useState } from 'react'
import { MessageCircle, Briefcase, Mail, Loader2, Clock } from 'lucide-react'
import { getOutreachLogs } from '../../../lib/prospectingStorage'

const CANAL_ICON = { whatsapp: MessageCircle, linkedin: Briefcase, email: Mail }
const CANAL_COLOR = { whatsapp: '#25D366', linkedin: '#0077b5', email: '#6366f1' }
const ESTADO_STYLE = {
  enviado:  'bg-success/15 text-success',
  abierto:  'bg-info/15 text-info',
  fallido:  'bg-error/15 text-error',
  pendiente:'bg-bg-tertiary text-text-muted',
}

function formatFecha(iso) {
  const d = new Date(iso)
  return d.toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function OutreachHistory({ prospectoId }) {
  const [logs, setLogs]       = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!prospectoId) return
    getOutreachLogs(prospectoId).then(({ data }) => {
      setLogs(data ?? [])
      setLoading(false)
    })
  }, [prospectoId])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-text-muted text-sm py-6 justify-center">
        <Loader2 size={15} className="animate-spin" /> Cargando historial…
      </div>
    )
  }

  if (!logs.length) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
        <Clock size={20} className="text-text-muted" />
        <p className="text-sm text-text-secondary font-medium">Sin mensajes enviados</p>
        <p className="text-xs text-text-muted">Aún no se ha contactado a este prospecto.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {logs.map((log, i) => {
        const Icon  = CANAL_ICON[log.canal]  ?? MessageCircle
        const color = CANAL_COLOR[log.canal] ?? '#6366f1'
        return (
          <div key={log.id} className="flex gap-3">
            {/* Timeline line */}
            <div className="flex flex-col items-center">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${color}20` }}
              >
                <Icon size={13} style={{ color }} />
              </div>
              {i < logs.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
            </div>

            {/* Content */}
            <div className="flex-1 pb-3">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-xs font-semibold text-text-primary capitalize">{log.canal}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ESTADO_STYLE[log.estado] ?? ESTADO_STYLE.pendiente}`}>
                  {log.estado}
                </span>
                <span className="text-xs text-text-muted ml-auto">{formatFecha(log.created_at)}</span>
              </div>
              {log.asunto && (
                <p className="text-xs text-text-muted mb-1">Asunto: {log.asunto}</p>
              )}
              <p className="text-xs text-text-secondary whitespace-pre-wrap bg-bg-tertiary rounded-lg px-3 py-2 leading-relaxed">
                {log.mensaje}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

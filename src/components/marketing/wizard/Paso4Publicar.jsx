import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, Send, CheckCircle, AlertCircle, Loader2, CirclePlay, Briefcase, Camera, Globe, Webhook, Trash2 } from 'lucide-react'
import { motion as m } from 'framer-motion'
import { useTiposContenido } from './paso3/useTiposContenido'

const PLATAFORMA_ICONS = {
  youtube:   CirclePlay,
  linkedin:  Briefcase,
  instagram: Camera,
  facebook:  Globe,
  n8n:       Webhook,
}

function formatFecha(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })
    + ' ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
}

function Confetti() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 0.6,
    color: ['#F59E0B', '#3B82F6', '#22C55E', '#EC4899', '#8B5CF6'][i % 5],
    size: 6 + Math.random() * 8,
  }))

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map(p => (
        <m.div
          key={p.id}
          initial={{ y: -20, x: `${p.x}vw`, opacity: 1, rotate: 0 }}
          animate={{ y: '100vh', opacity: 0, rotate: 360 * (Math.random() > 0.5 ? 1 : -1) }}
          transition={{ duration: 2.5 + Math.random(), delay: p.delay, ease: 'easeIn' }}
          style={{
            position: 'absolute',
            top: 0,
            width: p.size,
            height: p.size,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            backgroundColor: p.color,
          }}
        />
      ))}
    </div>
  )
}

export default function Paso4Publicar({ campana, piezas, integraciones, onDeletePieza, onBack, onActivar, activando }) {
  const { tiposMap } = useTiposContenido(campana?.empresa_id, null)
  const [enviado, setEnviado] = useState(!!campana.n8n_enviado)
  const [showConfetti, setShowConfetti] = useState(false)

  const n8nIntegracion = integraciones?.find(i => i.plataforma === 'n8n' && i.activa)
  const piezasListas = piezas.filter(p => p.archivo_url)

  // Detectar plataformas usadas que no tienen credenciales configuradas
  const plataformasUsadas = [...new Set(piezas.flatMap(p => p.plataformas ?? []))]
  const plataformasSinConfig = plataformasUsadas.filter(plat =>
    !integraciones?.find(i => i.plataforma === plat && i.activa)
  )

  const puedeActivar = piezas.length > 0 && plataformasSinConfig.length === 0

  // Group piezas by day
  const piezasPorDia = piezas.reduce((acc, p) => {
    const dia = p.fecha_publicacion ? p.fecha_publicacion.split('T')[0] : 'sin-fecha'
    if (!acc[dia]) acc[dia] = []
    acc[dia].push(p)
    return acc
  }, {})

  const diasOrdenados = Object.keys(piezasPorDia).sort()

  const handleActivar = async () => {
    await onActivar()
    setShowConfetti(true)
    setEnviado(true)
    setTimeout(() => setShowConfetti(false), 3500)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      {showConfetti && <Confetti />}

      <div>
        <h3 className="text-lg font-semibold text-text-primary">Publicar campaña</h3>
        <p className="text-sm text-text-muted mt-1">
          Revisa el timeline y activa la campaña para enviarla a n8n.
        </p>
      </div>

      {/* Status n8n */}
      <div className={`rounded-lg border p-4 flex items-start gap-3 ${
        n8nIntegracion ? 'border-success/30 bg-success/10' : 'border-warning/30 bg-warning/10'
      }`}>
        {n8nIntegracion
          ? <CheckCircle size={16} className="text-success mt-0.5 shrink-0" />
          : <AlertCircle size={16} className="text-warning mt-0.5 shrink-0" />
        }
        <div>
          <p className="text-sm font-medium text-text-primary">
            {n8nIntegracion ? 'n8n conectado' : 'n8n no configurado'}
          </p>
          <p className="text-xs text-text-muted mt-0.5">
            {n8nIntegracion
              ? 'El webhook está listo para recibir el contenido.'
              : 'Ve a Integraciones para configurar el webhook de n8n antes de publicar.'}
          </p>
        </div>
      </div>

      {/* Alerta de plataformas sin credenciales */}
      {plataformasSinConfig.length > 0 && (
        <div className="rounded-lg border border-error/30 bg-error/10 p-4 flex items-start gap-3">
          <AlertCircle size={16} className="text-error mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-error">Credenciales faltantes</p>
            <p className="text-xs text-text-muted mt-1">
              Las siguientes plataformas tienen piezas asignadas pero no están configuradas en Integraciones:
            </p>
            <ul className="mt-1.5 space-y-0.5">
              {plataformasSinConfig.map(plat => (
                <li key={plat} className="text-xs font-medium text-error capitalize">
                  • {plat}
                </li>
              ))}
            </ul>
            <p className="text-xs text-text-muted mt-2">
              Ve a <span className="text-accent font-medium">Integraciones</span> y configura cada plataforma antes de activar.
            </p>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div>
        <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3">
          Timeline — {piezas.length} piezas · {piezasListas.length} con archivo
        </p>
        <div className="space-y-4">
          {diasOrdenados.map(dia => (
            <div key={dia}>
              <p className="text-xs font-medium text-text-secondary mb-1.5">
                {dia !== 'sin-fecha' ? new Date(dia).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Sin fecha'}
              </p>
              <div className="space-y-1.5 pl-3 border-l border-border">
                {piezasPorDia[dia].map(p => {
                  const cfg = tiposMap?.[p.tipo] ?? { color: '#6B7280' }
                  return (
                    <div key={p.id} className="flex items-center gap-2 group">
                      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${p.archivo_url ? 'bg-success' : 'bg-border'}`} />
                      <span
                        className="text-xs font-medium px-1.5 py-0.5 rounded"
                        style={{ color: cfg.color, backgroundColor: `${cfg.color}20` }}
                      >
                        {p.tipo}
                      </span>
                      <span className="text-xs text-text-muted">
                        {p.plataformas?.map(pl => {
                          const Ico = PLATAFORMA_ICONS[pl]
                          return Ico ? <Ico key={pl} size={11} className="inline mr-0.5" /> : pl
                        })}
                      </span>
                      <span className="text-xs text-text-muted ml-auto">
                        {p.fecha_publicacion ? new Date(p.fecha_publicacion).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                      {onDeletePieza && !enviado && (
                        <button
                          type="button"
                          onClick={() => onDeletePieza(p.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-red-400 shrink-0 ml-1"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Éxito */}
      {enviado && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-lg border border-success/30 bg-success/10 p-5 text-center"
        >
          <CheckCircle size={32} className="text-success mx-auto mb-2" />
          <p className="text-sm font-semibold text-text-primary">¡Campaña activada!</p>
          <p className="text-xs text-text-muted mt-1">
            {piezasListas.length} piezas enviadas a n8n para publicación automática.
          </p>
        </motion.div>
      )}

      <div className="flex justify-between pt-2">
        <button onClick={onBack} disabled={activando || enviado} className="btn-secondary flex items-center gap-1.5">
          <ChevronLeft size={15} /> Atrás
        </button>
        <button
          onClick={handleActivar}
          disabled={activando || enviado || !puedeActivar}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          {activando
            ? <><Loader2 size={15} className="animate-spin" /> Enviando…</>
            : enviado
            ? <><CheckCircle size={15} /> Publicada</>
            : <><Send size={15} /> Activar campaña</>
          }
        </button>
      </div>
    </motion.div>
  )
}

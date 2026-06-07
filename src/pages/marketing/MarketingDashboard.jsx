import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Megaphone, CheckCircle, Wifi, Clock, Plus, Calendar, Plug } from 'lucide-react'
import KPICard from '../../components/ui/KPICard'
import { useAuth } from '../../context/AuthContext'
import { getKPIsMarketing } from '../../lib/marketingStorage'
import { TIPO_CONFIG } from '../../components/marketing/PiezaCard'

function formatProxima(pieza) {
  if (!pieza) return 'Sin publicaciones programadas'
  const cfg = TIPO_CONFIG[pieza.tipo] ?? TIPO_CONFIG.LQDedu
  const fecha = new Date(pieza.fecha_publicacion)
  const fechaStr = fecha.toLocaleString('es-MX', {
    weekday: 'short', day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit',
  })
  return `${cfg.label} · ${fechaStr}`
}

const CARD_VARIANTS = {
  hidden:  { opacity: 0, y: 16 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.25 } }),
}

export default function MarketingDashboard() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [kpis, setKpis] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    if (!session?.empresa_id) {
      setCargando(false)
      return
    }
    getKPIsMarketing(session.empresa_id)
      .then(setKpis)
      .finally(() => setCargando(false))
  }, [session?.empresa_id])

  if (!session?.empresa_id) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-text-primary mb-1">Marketing</h1>
        <p className="text-text-secondary text-sm mb-8">Campanas, contenido y publicacion automatizada</p>
        <div className="card text-center py-12">
          <Megaphone size={32} className="text-text-muted mx-auto mb-3" />
          <p className="text-text-primary font-semibold mb-1">Sin empresa asignada</p>
          <p className="text-text-muted text-sm">
            Tu cuenta no tiene empresa asociada. Contacta al administrador para configurarla.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary mb-1">Marketing</h1>
        <p className="text-text-secondary text-sm">
          Campanas semanales, contenido y publicacion automatizada
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <motion.div custom={0} variants={CARD_VARIANTS} initial="hidden" animate="visible">
          <KPICard
            icon={Megaphone}
            value={cargando ? '—' : (kpis?.campanasActivas ?? 0)}
            label="Campanas activas esta semana"
            color="text-pink-400"
            loading={cargando}
          />
        </motion.div>
        <motion.div custom={1} variants={CARD_VARIANTS} initial="hidden" animate="visible">
          <KPICard
            icon={CheckCircle}
            value={cargando ? '—' : (kpis?.piezasPublicadas ?? 0)}
            label="Piezas publicadas este mes"
            color="text-success"
            loading={cargando}
          />
        </motion.div>
        <motion.div custom={2} variants={CARD_VARIANTS} initial="hidden" animate="visible">
          <KPICard
            icon={Wifi}
            value={cargando ? '—' : (kpis?.redesConectadas ?? 0)}
            label="Redes conectadas"
            color="text-accent"
            loading={cargando}
          />
        </motion.div>
        <motion.div custom={3} variants={CARD_VARIANTS} initial="hidden" animate="visible">
          <KPICard
            icon={Clock}
            value={cargando ? '—' : (kpis?.proximaPublicacion ? 'Prox.' : '—')}
            label={cargando ? 'Cargando...' : formatProxima(kpis?.proximaPublicacion)}
            color="text-warning"
            loading={cargando}
          />
        </motion.div>
      </div>

      {/* Accesos rápidos */}
      <div className="mb-6">
        <h2 className="text-text-primary font-semibold text-sm mb-3">Acciones principales</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: Plus,
              titulo: 'Nueva campana semanal',
              desc: 'Define el guion con AI y genera el calendario de publicaciones',
              to: '/mkt/contenido/nueva',
              color: 'text-accent',
              bg: 'bg-accent/10 border-accent/30',
            },
            {
              icon: Calendar,
              titulo: 'Ver calendario',
              desc: 'Visualiza todas las piezas programadas por dia y plataforma',
              to: '/mkt/calendario',
              color: 'text-success',
              bg: 'bg-success/10 border-success/30',
            },
            {
              icon: Plug,
              titulo: 'Gestionar integraciones',
              desc: 'Conecta YouTube, LinkedIn, Instagram, Facebook y n8n',
              to: '/integraciones',
              color: 'text-warning',
              bg: 'bg-warning/10 border-warning/30',
            },
          ].map((card, i) => {
            const Icon = card.icon
            return (
              <motion.button
                key={card.to}
                custom={i}
                variants={CARD_VARIANTS}
                initial="hidden"
                animate="visible"
                onClick={() => navigate(card.to)}
                className={`
                  card text-left border hover:border-accent/40 hover:shadow-md
                  transition-all duration-200 cursor-pointer
                  ${card.bg}
                `}
              >
                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-md bg-bg-primary/50 mb-3`}>
                  <Icon size={20} className={card.color} />
                </div>
                <p className="text-text-primary font-semibold text-sm mb-1">{card.titulo}</p>
                <p className="text-text-muted text-xs leading-relaxed">{card.desc}</p>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

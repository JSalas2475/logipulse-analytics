import { useEffect, useState } from 'react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
} from 'recharts'
import { motion } from 'framer-motion'
import { ListChecks, AlertCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { PRIORIDADES, ESTADOS } from '../../lib/pendientesStorage'
import SectionHeader, { HeaderKPI } from './SectionHeader'

const PRIORIDAD_COLOR = {
  urgent: { fill: '#E15B7C', bg: '#FFD3DD' },
  high:   { fill: '#D87038', bg: '#FFC8A0' },
  medium: { fill: '#E0A800', bg: '#FFE9A8' },
  low:    { fill: '#4FB07E', bg: '#C9F0DA' },
}

const ESTADO_TONE = {
  pendiente:  'lavender',
  en_curso:   'blue',
  revision:   'yellow',
  completado: 'mint',
  bloqueado:  'pink',
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-bg-secondary border border-border rounded-2xl px-4 py-3 shadow-card">
      <p className="text-text-primary font-bold text-sm">{d.label}</p>
      <div className="flex items-baseline gap-2 mt-1">
        <span className="text-2xl font-bold text-text-primary tabular-nums">{d.value}</span>
        <span className="text-text-muted text-xs">pendientes · {d.pct}%</span>
      </div>
    </div>
  )
}

export default function PendientesDashboardCard() {
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [lista, setLista]     = useState([])     // pendientes activos (para lista izq)
  const [donutData, setDonut] = useState([])     // counts por prioridad
  const [total, setTotal]     = useState(0)

  async function cargar() {
    // "Activos" = pendiente / en_curso / revisión.
    // Excluimos completado (ya hechas) y bloqueado (en espera, no accionables).
    // El donut y el contador derivan de esta misma query, así que se quedan
    // sincronizados con la lista visible.
    const { data, error: queryError } = await supabase
      .from('pendientes')
      .select('id, titulo, estado, prioridad, fecha')
      .not('estado', 'in', '(completado,bloqueado)')
      .order('created_at', { ascending: false })

    if (queryError) {
      setError(queryError.message)
      setLoading(false)
      return
    }

    // Ordenar por prioridad luego por fecha
    const prioOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
    const sorted = [...(data ?? [])].sort((a, b) => {
      const dA = prioOrder[a.prioridad] ?? 99
      const dB = prioOrder[b.prioridad] ?? 99
      if (dA !== dB) return dA - dB
      if (a.fecha && b.fecha) return new Date(a.fecha) - new Date(b.fecha)
      return 0
    })

    setLista(sorted)
    setTotal(sorted.length)

    // Counts por prioridad para el donut
    const counts = new Map(PRIORIDADES.map(p => [p.value, 0]))
    for (const r of sorted) {
      if (counts.has(r.prioridad)) counts.set(r.prioridad, counts.get(r.prioridad) + 1)
    }
    const tot = sorted.length || 1
    setDonut(
      PRIORIDADES
        .map(p => ({
          key:   p.value,
          label: p.label,
          value: counts.get(p.value) ?? 0,
          pct:   Math.round((counts.get(p.value) / tot) * 100),
          ...PRIORIDAD_COLOR[p.value],
        }))
        .filter(d => d.value > 0),  // solo segmentos > 0
    )

    setLoading(false)
  }

  useEffect(() => {
    cargar()
    const channel = supabase
      .channel('pendientes-dashboard-split')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'pendientes' },
        () => cargar(),
      )
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  if (loading) {
    return (
      <div className="card h-[420px] flex items-center justify-center">
        <div className="text-text-muted text-sm animate-pulse">Cargando pendientes...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card h-[420px] flex flex-col items-center justify-center text-center px-6">
        <AlertCircle size={32} className="text-error mb-3" />
        <p className="text-text-primary font-semibold mb-1">No se pudo cargar pendientes</p>
        <p className="text-text-muted text-sm max-w-md">{error}</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      className="card"
    >
      <SectionHeader
        icon={ListChecks}
        title="Pendientes"
        subtitle="Activos (personal + equipo) ordenados por urgencia"
        action={<HeaderKPI label="Activos" value={total} />}
      />

      {total === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-full bg-pastel-mint flex items-center justify-center mb-3">
            <ListChecks size={24} className="text-tone-mint" />
          </div>
          <p className="text-text-primary font-semibold text-sm">¡Sin pendientes activos!</p>
          <p className="text-text-muted text-xs mt-1">Buen trabajo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* IZQUIERDA — Lista scrollable */}
          <div className="min-h-0">
            <div className="max-h-[320px] overflow-y-auto pr-2 -mr-2 space-y-2">
              {lista.map((t, i) => {
                const estadoInfo = ESTADOS.find(e => e.value === t.estado)
                const tone       = ESTADO_TONE[t.estado] ?? 'lavender'
                return (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.02 }}
                    whileHover={{ x: 6 }}
                    className="relative flex items-center gap-3 p-3 rounded-xl bg-bg-tertiary cursor-pointer overflow-hidden group"
                  >
                    {/* Barra accent del lado izquierdo que aparece en hover */}
                    <span
                      className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-r origin-left scale-y-0 group-hover:scale-y-100 transition-transform duration-300 ease-out"
                      aria-hidden="true"
                    />
                    <span className={`chip chip-${tone} shrink-0`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                      {estadoInfo?.label ?? t.estado}
                    </span>
                    <p className="text-text-primary text-sm font-medium truncate flex-1">
                      {t.titulo}
                    </p>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* DERECHA — Donut grueso con corners redondeados */}
          <div className="flex flex-col items-center justify-center min-h-[300px]">
            <div className="relative w-full h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  {/* Gradientes para cada segmento */}
                  <defs>
                    {donutData.map((d, i) => (
                      <linearGradient
                        key={`grad-${i}`}
                        id={`donut-grad-${i}`}
                        x1="0%" y1="0%" x2="100%" y2="100%"
                      >
                        <stop offset="0%"   stopColor={d.fill} stopOpacity={1} />
                        <stop offset="100%" stopColor={d.fill} stopOpacity={0.75} />
                      </linearGradient>
                    ))}
                  </defs>

                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={120}
                    paddingAngle={4}
                    cornerRadius={12}
                    startAngle={90}
                    endAngle={-270}
                    animationBegin={300}
                    animationDuration={1400}
                    animationEasing="ease-out"
                  >
                    {donutData.map((d, i) => (
                      <Cell
                        key={i}
                        fill={`url(#donut-grad-${i})`}
                        stroke="var(--color-bg-secondary)"
                        strokeWidth={3}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Total al centro — más prominente */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest mb-1">
                  Total
                </p>
                <p className="text-5xl font-bold text-text-primary tabular-nums leading-none">
                  {total}
                </p>
                <p className="text-text-muted text-[11px] mt-1.5">pendientes</p>
              </div>
            </div>

            {/* Leyenda */}
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-3">
              {donutData.map(d => (
                <div key={d.key} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: d.fill }}
                  />
                  <span className="text-text-secondary text-xs">
                    {d.label} <span className="text-text-primary font-semibold tabular-nums">{d.value}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}

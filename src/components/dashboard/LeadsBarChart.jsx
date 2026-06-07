import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts'
import { motion } from 'framer-motion'
import { TrendingUp, AlertCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import SectionHeader, { HeaderKPI } from './SectionHeader'

/**
 * Configuración de las 6 etapas del pipeline.
 * Cada etapa tiene un color pastel (fill) y su tono saturado (stroke / hover).
 */
const STAGES = [
  { etapa: 'New',                   color: '#D9CFFE', tone: '#6B5FD8' },
  { etapa: 'Partners',              color: '#C7DEFF', tone: '#4A86E8' },
  { etapa: 'Seguimiento constante', color: '#FFE9A8', tone: '#C89500', label: 'Seguimiento' },
  { etapa: 'Proposition',           color: '#C9F0DA', tone: '#4FB07E' },
  { etapa: 'Won',                   color: '#FFD3DD', tone: '#E15B7C' },
  { etapa: 'Paused Service',        color: '#FFC8A0', tone: '#D87038', label: 'Paused' },
]

/** Tooltip custom — muestra cantidad y porcentaje */
function CustomTooltip({ active, payload, total }) {
  if (!active || !payload?.length) return null
  const data = payload[0].payload
  const pct  = total > 0 ? Math.round((data.cantidad / total) * 100) : 0
  return (
    <div className="bg-bg-secondary border border-border rounded-2xl px-4 py-3 shadow-card">
      <p className="text-text-primary font-bold text-sm">{data.etapa}</p>
      <div className="flex items-baseline gap-2 mt-1">
        <span className="text-2xl font-bold text-text-primary tabular-nums">{data.cantidad}</span>
        <span className="text-text-muted text-xs">leads · {pct}%</span>
      </div>
    </div>
  )
}

export default function LeadsBarChart() {
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [data, setData]       = useState([])
  const [total, setTotal]     = useState(0)

  async function cargar() {
    const { data: leads, error: queryError } = await supabase
      .from('crm_leads')
      .select('etapa')
    if (queryError) {
      setError(queryError.message)
      setLoading(false)
      return
    }
    const counts = new Map(STAGES.map(s => [s.etapa, 0]))
    for (const row of leads ?? []) {
      if (counts.has(row.etapa)) counts.set(row.etapa, counts.get(row.etapa) + 1)
    }
    const chartData = STAGES.map(s => ({
      etapa:    s.label ?? s.etapa,
      etapaRaw: s.etapa,
      cantidad: counts.get(s.etapa) ?? 0,
      color:    s.color,
      tone:     s.tone,
    }))
    setData(chartData)
    setTotal((leads ?? []).length)
    setLoading(false)
  }

  useEffect(() => {
    cargar()
    // Realtime: se actualiza al toque cuando alguien modifica crm_leads
    const channel = supabase
      .channel('crm_leads-dashboard')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'crm_leads' },
        () => cargar(),
      )
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  if (loading) {
    return (
      <div className="card h-[420px] flex items-center justify-center">
        <div className="text-text-muted text-sm animate-pulse">Cargando pipeline...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card h-[420px] flex flex-col items-center justify-center text-center px-6">
        <AlertCircle size={32} className="text-error mb-3" />
        <p className="text-text-primary font-semibold mb-1">No se pudo cargar el pipeline</p>
        <p className="text-text-muted text-sm max-w-md">{error}</p>
      </div>
    )
  }

  const maxValue = Math.max(...data.map(d => d.cantidad), 1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card"
    >
      {/* Header */}
      <SectionHeader
        icon={TrendingUp}
        title="Pipeline de Leads"
        subtitle="Distribución de prospectos por etapa"
        action={<HeaderKPI label="Total" value={total} />}
      />

      {/* Bar Chart con animación de entrada */}
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 24, right: 8, left: -8, bottom: 8 }}
            barCategoryGap="20%"
          >
            <XAxis
              dataKey="etapa"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-text-muted)', fontSize: 12, fontWeight: 500 }}
              interval={0}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              allowDecimals={false}
              domain={[0, Math.ceil(maxValue * 1.2)]}
            />
            <Tooltip
              cursor={false}
              content={<CustomTooltip total={total} />}
            />
            <Bar
              dataKey="cantidad"
              radius={[12, 12, 12, 12]}
              animationDuration={1400}
              animationEasing="ease-out"
              animationBegin={200}
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
              <LabelList
                dataKey="cantidad"
                position="top"
                fill="var(--color-text-primary)"
                fontSize={13}
                fontWeight={700}
                formatter={(v) => v > 0 ? v : ''}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}

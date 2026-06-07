import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts'
import { motion } from 'framer-motion'
import { ListChecks, AlertCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { PRIORIDADES } from '../../lib/pendientesStorage'
import SectionHeader, { HeaderKPI } from './SectionHeader'

// Map por prioridad → color pastel + tone
const PRIORIDAD_COLOR = {
  urgent: { fill: '#FFD3DD', tone: '#E15B7C' },
  high:   { fill: '#FFC8A0', tone: '#D87038' },
  medium: { fill: '#FFE9A8', tone: '#C89500' },
  low:    { fill: '#C9F0DA', tone: '#4FB07E' },
}

function CustomTooltip({ active, payload, total }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  const pct = total > 0 ? Math.round((d.cantidad / total) * 100) : 0
  return (
    <div className="bg-bg-secondary border border-border rounded-2xl px-4 py-3 shadow-card">
      <p className="text-text-primary font-bold text-sm">{d.label}</p>
      <div className="flex items-baseline gap-2 mt-1">
        <span className="text-2xl font-bold text-text-primary tabular-nums">{d.cantidad}</span>
        <span className="text-text-muted text-xs">pendientes · {pct}%</span>
      </div>
    </div>
  )
}

export default function PendientesBarChart() {
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [data, setData]       = useState([])
  const [total, setTotal]     = useState(0)

  async function cargar() {
    // Cuenta pendientes ACTIVOS (cualquier estado distinto de completado)
    const { data: pend, error: queryError } = await supabase
      .from('pendientes')
      .select('prioridad,estado')
      .neq('estado', 'completado')

    if (queryError) {
      setError(queryError.message)
      setLoading(false)
      return
    }

    const counts = new Map(PRIORIDADES.map(p => [p.value, 0]))
    for (const row of pend ?? []) {
      if (counts.has(row.prioridad)) counts.set(row.prioridad, counts.get(row.prioridad) + 1)
    }

    const chartData = PRIORIDADES.map(p => ({
      key:      p.value,
      label:    p.label,
      cantidad: counts.get(p.value) ?? 0,
      ...PRIORIDAD_COLOR[p.value],
    }))
    setData(chartData)
    setTotal((pend ?? []).length)
    setLoading(false)
  }

  useEffect(() => {
    cargar()

    // Realtime: actualizar cuando cambia algo en `pendientes`
    const channel = supabase
      .channel('pendientes-dashboard')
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

  const maxValue = Math.max(...data.map(d => d.cantidad), 1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      className="card"
    >
      {/* Header */}
      <SectionHeader
        icon={ListChecks}
        title="Pendientes"
        subtitle="Activos por urgencia (personal + equipo)"
        action={<HeaderKPI label="Activos" value={total} />}
      />

      {/* Bar Chart */}
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 24, right: 8, left: -8, bottom: 8 }}
            barCategoryGap="20%"
          >
            <XAxis
              dataKey="label"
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
              animationBegin={400}
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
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

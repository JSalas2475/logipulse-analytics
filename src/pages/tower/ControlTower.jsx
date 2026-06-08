import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Activity, Clock, DollarSign, Package, AlertTriangle, Truck } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuth } from '../../context/AuthContext'
import PageHeader from '../../components/ui/PageHeader'
import MetricTile from '../../components/ui/MetricTile'
import DataTable from '../../components/ui/DataTable'
import StatusBadge from '../../components/ui/StatusBadge'
import { getShipmentKPIs, getShipmentsAtRisk, getOtdTrend } from '../../lib/towerStorage'
import { getCarriers } from '../../lib/freightStorage'
import { formatPercent, formatHours, shipmentStatusVariant } from '../../lib/formatters'

function computeOtdDelta(trend) {
  if (!trend || trend.length < 2) return null
  const last = trend[trend.length - 1]?.otd
  const prev = trend[trend.length - 2]?.otd
  if (last == null || prev == null) return null
  return Math.round((last - prev) * 10) / 10
}

export default function ControlTower() {
  const { session } = useAuth()
  const [kpis, setKpis] = useState(null)
  const [atRisk, setAtRisk] = useState([])
  const [trend, setTrend] = useState([])
  const [carrierCount, setCarrierCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const empresaId = session?.empresa_id

  useEffect(() => {
    if (!empresaId) { setLoading(false); return }
    Promise.all([
      getShipmentKPIs(empresaId),
      getShipmentsAtRisk(empresaId),
      getOtdTrend(empresaId),
      getCarriers(empresaId),
    ]).then(([k, r, t, carriers]) => {
      setKpis(k)
      setAtRisk(r)
      setCarrierCount(carriers.length)
      setTrend(t.length ? t : [{ week: 'Current', otd: k?.onTimeDelivery ?? 0 }])
      setLoading(false)
    })
  }, [empresaId])

  if (session?.rol === 'superadmin') return <Navigate to="/admin/empresas" replace />

  if (!empresaId) {
    return (
      <div className="panel text-center py-16">
        <p className="text-text-primary font-semibold">No company assigned</p>
        <p className="text-text-muted text-sm mt-1">Contact your administrator to access Control Tower.</p>
      </div>
    )
  }

  const otdDelta = computeOtdDelta(trend)

  const columns = [
    { key: 'reference', label: 'Reference' },
    { key: 'route', label: 'Route', render: r => `${r.origin_city ?? '—'} → ${r.dest_city ?? '—'}` },
    { key: 'carrier', label: 'Carrier', render: r => r.carriers?.name ?? '—' },
    { key: 'status', label: 'Status', render: r => <StatusBadge variant={shipmentStatusVariant(r.status)} dot>{r.status}</StatusBadge> },
    { key: 'dwell', label: 'Dwell', render: r => formatHours(r.dwell_hours) },
  ]

  return (
    <div>
      <PageHeader
        title="Control Tower"
        description="Transport KPIs, at-risk shipments, and OTD trend"
        breadcrumbs={['Operations', 'Control Tower']}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        <MetricTile
          loading={loading}
          icon={Activity}
          label="OTD"
          value={formatPercent(kpis?.onTimeDelivery)}
          accent="emerald"
          trend={otdDelta}
          trendLabel={otdDelta != null ? 'vs prior period' : undefined}
        />
        <MetricTile loading={loading} icon={DollarSign} label="Cost / mile" value={kpis?.costPerMile != null ? `$${kpis.costPerMile.toFixed(2)}` : '—'} accent="sky" />
        <MetricTile loading={loading} icon={Package} label="Active shipments" value={kpis?.activeShipments ?? '—'} accent="sky" />
        <MetricTile loading={loading} icon={AlertTriangle} label="Delayed / at risk" value={kpis?.delayedLoads ?? '—'} accent="amber" />
        <MetricTile loading={loading} icon={Clock} label="Avg dwell" value={formatHours(kpis?.avgDwellTime)} accent="rose" />
        <MetricTile loading={loading} icon={Truck} label="Active carriers" value={carrierCount} accent="sky" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="panel">
          <h3 className="text-sm font-semibold text-text-primary mb-4">OTD trend</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <XAxis dataKey="week" tick={{ fontSize: 11 }} stroke="var(--color-text-muted)" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="var(--color-text-muted)" />
                <Tooltip />
                <Line type="monotone" dataKey="otd" stroke="#0EA5E9" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-primary mb-3">Shipments at risk</h3>
          <DataTable columns={columns} rows={atRisk} emptyMessage="No at-risk shipments" keyField="id" />
        </div>
      </div>
    </div>
  )
}

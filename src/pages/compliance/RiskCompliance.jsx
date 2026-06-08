import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import StatusBadge from '../../components/ui/StatusBadge'
import MetricTile from '../../components/ui/MetricTile'
import { getRouteAlerts, getAlertSummary } from '../../lib/complianceStorage'
import { severityVariant } from '../../lib/formatters'
import { ShieldAlert, AlertTriangle } from 'lucide-react'

const TYPE_LABELS = { weather: 'Weather', customs: 'Customs', port: 'Port', strike: 'Strike', other: 'Other' }

export default function RiskCompliance() {
  const { session } = useAuth()
  const [alerts, setAlerts] = useState([])
  const [summary, setSummary] = useState(null)
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const empresaId = session?.empresa_id

  useEffect(() => {
    if (!empresaId) { setLoading(false); return }
    const f = filter ? { alert_type: filter } : {}
    Promise.all([getRouteAlerts(empresaId, f), getAlertSummary(empresaId)]).then(([a, s]) => {
      setAlerts(a)
      setSummary(s)
      setLoading(false)
    })
  }, [empresaId, filter])

  if (session?.rol === 'superadmin') return <Navigate to="/admin/empresas" replace />
  if (!empresaId) return <div className="panel text-center py-16 text-text-muted">No company assigned.</div>

  const columns = [
    { key: 'severity', label: 'Severity', render: r => <StatusBadge variant={severityVariant(r.severity)} dot>{r.severity}</StatusBadge> },
    { key: 'type', label: 'Type', render: r => TYPE_LABELS[r.alert_type] ?? r.alert_type },
    { key: 'region', label: 'Region' },
    { key: 'title', label: 'Alert' },
    { key: 'when', label: 'Date', render: r => new Date(r.created_at).toLocaleDateString('en-US') },
  ]

  return (
    <div>
      <PageHeader title="Risk & Compliance" description="Route alerts, customs, and disruptions" breadcrumbs={['Operations', 'Risk']} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <MetricTile loading={loading} icon={ShieldAlert} label="Active alerts" value={summary?.total ?? 0} accent="sky" />
        <MetricTile loading={loading} icon={AlertTriangle} label="Critical" value={summary?.critical ?? 0} accent="rose" />
        <MetricTile loading={loading} icon={AlertTriangle} label="High severity" value={summary?.high ?? 0} accent="amber" />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button type="button" onClick={() => setFilter('')} className={`btn-secondary text-xs ${!filter ? 'ring-2 ring-accent' : ''}`}>All</button>
        {Object.entries(TYPE_LABELS).map(([k, v]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={`btn-secondary text-xs ${filter === k ? 'ring-2 ring-accent' : ''}`}>{v}</button>
        ))}
      </div>

      <DataTable columns={columns} rows={alerts} emptyMessage="No active alerts" />
    </div>
  )
}

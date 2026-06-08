import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import StatusBadge from '../../components/ui/StatusBadge'
import MetricTile from '../../components/ui/MetricTile'
import { getPipelineHealth } from '../../lib/pipelineStorage'
import { formatPercent, formatNumber } from '../../lib/formatters'
import { Database, Clock, CheckCircle, XCircle } from 'lucide-react'

export default function DataPipeline() {
  const { session } = useAuth()
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)

  const empresaId = session?.empresa_id

  useEffect(() => {
    if (!empresaId) { setLoading(false); return }
    getPipelineHealth(empresaId).then(h => { setHealth(h); setLoading(false) })
  }, [empresaId])

  if (session?.rol === 'superadmin') return <Navigate to="/admin/empresas" replace />
  if (!empresaId) return <div className="panel text-center py-16 text-text-muted">No company assigned.</div>

  const statusVariant = s => ({ success: 'success', partial: 'warning', failed: 'error' }[s] ?? 'neutral')

  const columns = [
    { key: 'source', label: 'Source' },
    { key: 'in', label: 'Records', render: r => formatNumber(r.records_in) },
    { key: 'ok', label: 'OK', render: r => formatNumber(r.records_ok) },
    { key: 'err', label: 'Errors', render: r => formatNumber(r.errors) },
    { key: 'lat', label: 'Latency', render: r => r.latency_ms ? `${r.latency_ms}ms` : '—' },
    { key: 'status', label: 'Status', render: r => <StatusBadge variant={statusVariant(r.status)} dot>{r.status}</StatusBadge> },
    { key: 'ran', label: 'Last run', render: r => new Date(r.ran_at).toLocaleString('en-US') },
  ]

  return (
    <div>
      <PageHeader title="Data Pipeline" description="EDI ingestion and operational feed health" breadcrumbs={['Operations', 'Pipeline']} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <MetricTile loading={loading} icon={Database} label="Records ingested" value={formatNumber(health?.ingestRate)} accent="sky" />
        <MetricTile loading={loading} icon={CheckCircle} label="Success rate" value={formatPercent(health?.successRate)} accent="emerald" />
        <MetricTile loading={loading} icon={XCircle} label="Error rate" value={formatPercent(health?.errorRate)} accent="rose" />
        <MetricTile loading={loading} icon={Clock} label="P95 latency" value={health?.latencyP95 ? `${health.latencyP95}ms` : '—'} accent="amber" />
      </div>

      <DataTable columns={columns} rows={health?.logs ?? []} emptyMessage="No EDI runs — see docs/DATA.md" />
    </div>
  )
}

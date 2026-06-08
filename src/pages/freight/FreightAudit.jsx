import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import StatusBadge from '../../components/ui/StatusBadge'
import MetricTile from '../../components/ui/MetricTile'
import { getCarriers, getFreightSummary } from '../../lib/freightStorage'
import { formatPercent, formatCurrency } from '../../lib/formatters'
import { Truck, AlertCircle, FileText } from 'lucide-react'

export default function FreightAudit() {
  const { session } = useAuth()
  const [carriers, setCarriers] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  const empresaId = session?.empresa_id

  useEffect(() => {
    if (!empresaId) { setLoading(false); return }
    Promise.all([getCarriers(empresaId), getFreightSummary(empresaId)]).then(([c, s]) => {
      setCarriers(c)
      setSummary(s)
      setLoading(false)
    })
  }, [empresaId])

  if (session?.rol === 'superadmin') return <Navigate to="/admin/empresas" replace />
  if (!empresaId) {
    return <div className="panel text-center py-16 text-text-muted">No company assigned.</div>
  }

  const carrierCols = [
    { key: 'name', label: 'Carrier' },
    { key: 'scac', label: 'SCAC' },
    { key: 'otd', label: 'OTD', render: r => formatPercent(r.on_time_pct) },
    { key: 'cost', label: 'Cost Index', render: r => r.cost_index?.toFixed(1) ?? '—' },
    { key: 'rating', label: 'Rating', render: r => `${r.rating?.toFixed(1) ?? '—'} ★` },
  ]

  const invoiceCols = [
    { key: 'invoice_number', label: 'Invoice' },
    { key: 'carrier', label: 'Carrier', render: r => r.carriers?.name ?? '—' },
    { key: 'billed', label: 'Billed', render: r => formatCurrency(r.billed_amount) },
    { key: 'audited', label: 'Audited', render: r => formatCurrency(r.audited_amount) },
    { key: 'flag', label: 'Discrepancy', render: r => (
      <StatusBadge variant={r.discrepancy_flag ? 'warning' : 'success'} dot>
        {r.discrepancy_flag ? 'Yes' : 'No'}
      </StatusBadge>
    ) },
  ]

  return (
    <div>
      <PageHeader title="Freight Audit" description="Carrier scorecard and invoice audit" breadcrumbs={['Operations', 'Freight Audit']} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <MetricTile loading={loading} icon={Truck} label="Carriers" value={carriers.length} accent="emerald" />
        <MetricTile loading={loading} icon={FileText} label="Invoices" value={summary?.invoiceCount ?? 0} accent="sky" />
        <MetricTile loading={loading} icon={AlertCircle} label="Discrepancies" value={summary?.discrepancyCount ?? 0} accent="amber" />
      </div>

      <h3 className="text-sm font-semibold mb-3">Carriers</h3>
      <DataTable columns={carrierCols} rows={carriers} emptyMessage="No carriers — see docs/DATA.md" />

      <h3 className="text-sm font-semibold mb-3">Freight invoices</h3>
      <DataTable columns={invoiceCols} rows={summary?.invoices ?? []} emptyMessage="No invoices on file" />
    </div>
  )
}

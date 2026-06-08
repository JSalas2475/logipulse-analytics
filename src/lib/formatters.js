export function formatPercent(value, decimals = 1) {
  if (value == null || Number.isNaN(Number(value))) return '—'
  return `${Number(value).toFixed(decimals)}%`
}

export function formatCurrency(value) {
  if (value == null || Number.isNaN(Number(value))) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

export function formatNumber(value) {
  if (value == null || Number.isNaN(Number(value))) return '—'
  return new Intl.NumberFormat('en-US').format(value)
}

export function formatHours(value) {
  if (value == null || Number.isNaN(Number(value))) return '—'
  return `${Number(value).toFixed(1)}h`
}

export function severityVariant(severity) {
  const map = { critical: 'error', high: 'warning', medium: 'info', low: 'neutral' }
  return map[severity] ?? 'neutral'
}

export function shipmentStatusVariant(status) {
  const map = { delivered: 'success', in_transit: 'info', delayed: 'warning', at_risk: 'error' }
  return map[status] ?? 'neutral'
}

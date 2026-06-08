import { supabase } from './supabase'

/** Pure KPI math — used by getShipmentKPIs and unit tests. */
export function computeShipmentKPIs(rows) {
  if (!rows?.length) return null

  const active = rows.filter(s => ['in_transit', 'delayed', 'at_risk'].includes(s.status)).length
  const delayed = rows.filter(s => s.status === 'delayed' || s.status === 'at_risk').length
  const delivered = rows.filter(s => s.on_time != null)
  const otd = delivered.length
    ? (delivered.filter(s => s.on_time).length / delivered.length) * 100
    : null
  const costs = rows.filter(s => s.cost_per_mile != null).map(s => Number(s.cost_per_mile))
  const dwells = rows.filter(s => s.dwell_hours != null).map(s => Number(s.dwell_hours))

  return {
    onTimeDelivery: otd,
    costPerMile: costs.length ? costs.reduce((a, b) => a + b, 0) / costs.length : null,
    avgDwellTime: dwells.length ? dwells.reduce((a, b) => a + b, 0) / dwells.length : null,
    activeShipments: active,
    delayedLoads: delayed,
  }
}

export async function getShipmentKPIs(empresa_id) {
  if (!empresa_id) return null
  const { data: shipments } = await supabase
    .from('shipments')
    .select('status, cost_per_mile, dwell_hours, on_time')
    .eq('empresa_id', empresa_id)

  return computeShipmentKPIs(shipments ?? [])
}

export async function getShipmentsAtRisk(empresa_id, limit = 10) {
  if (!empresa_id) return []
  const { data } = await supabase
    .from('shipments')
    .select('*, carriers(name, scac)')
    .eq('empresa_id', empresa_id)
    .in('status', ['delayed', 'at_risk'])
    .order('created_at', { ascending: false })
    .limit(limit)
  return data ?? []
}

export async function getOtdTrend(empresa_id) {
  if (!empresa_id) return []
  const { data } = await supabase
    .from('shipments')
    .select('delivered_at, on_time')
    .eq('empresa_id', empresa_id)
    .not('delivered_at', 'is', null)
    .order('delivered_at', { ascending: true })
    .limit(30)

  const byWeek = {}
  for (const s of data ?? []) {
    const d = new Date(s.delivered_at)
    const key = `${d.getFullYear()}-W${Math.ceil((d.getDate()) / 7)}`
    if (!byWeek[key]) byWeek[key] = { total: 0, onTime: 0 }
    byWeek[key].total++
    if (s.on_time) byWeek[key].onTime++
  }
  return Object.entries(byWeek).map(([week, v]) => ({
    week,
    otd: v.total ? Math.round((v.onTime / v.total) * 100) : 0,
  }))
}

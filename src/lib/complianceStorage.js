import { supabase } from './supabase'

export async function getRouteAlerts(empresa_id, filters = {}) {
  if (!empresa_id) return []
  let q = supabase
    .from('route_alerts')
    .select('*')
    .eq('empresa_id', empresa_id)
    .eq('active', true)
    .order('created_at', { ascending: false })
  if (filters.alert_type) q = q.eq('alert_type', filters.alert_type)
  if (filters.severity) q = q.eq('severity', filters.severity)
  const { data } = await q
  return data ?? []
}

export async function getAlertSummary(empresa_id) {
  const alerts = await getRouteAlerts(empresa_id)
  return {
    total: alerts.length,
    critical: alerts.filter(a => a.severity === 'critical').length,
    high: alerts.filter(a => a.severity === 'high').length,
    byType: alerts.reduce((acc, a) => {
      acc[a.alert_type] = (acc[a.alert_type] || 0) + 1
      return acc
    }, {}),
  }
}

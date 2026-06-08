import { supabase } from './supabase'

export async function getEdiLogs(empresa_id, limit = 50) {
  if (!empresa_id) return []
  const { data } = await supabase
    .from('edi_ingest_logs')
    .select('*')
    .eq('empresa_id', empresa_id)
    .order('ran_at', { ascending: false })
    .limit(limit)
  return data ?? []
}

export async function getPipelineHealth(empresa_id) {
  const logs = await getEdiLogs(empresa_id, 20)
  if (!logs.length) return null

  const totalIn = logs.reduce((s, l) => s + l.records_in, 0)
  const totalOk = logs.reduce((s, l) => s + l.records_ok, 0)
  const totalErr = logs.reduce((s, l) => s + l.errors, 0)
  const latencies = logs.filter(l => l.latency_ms).map(l => l.latency_ms).sort((a, b) => a - b)
  const p95 = latencies.length ? latencies[Math.floor(latencies.length * 0.95)] ?? latencies.at(-1) : null

  return {
    ingestRate: totalIn,
    successRate: totalIn ? ((totalOk / totalIn) * 100) : 0,
    errorRate: totalIn ? ((totalErr / totalIn) * 100) : 0,
    latencyP95: p95,
    lastRun: logs[0]?.ran_at,
    logs,
  }
}

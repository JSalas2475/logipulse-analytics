/**
 * Builds a compact operational snapshot for AI system prompts (RAG-lite).
 */
import { getShipmentKPIs, getShipmentsAtRisk } from './towerStorage'
import { getRouteAlerts } from './complianceStorage'
import { getPipelineHealth } from './pipelineStorage'

export function formatOperationalSnapshot({ kpis, atRisk, alerts, pipeline }) {
  const lines = ['[LIVE OPERATIONAL SNAPSHOT]']

  if (kpis) {
    lines.push(
      `OTD: ${kpis.onTimeDelivery != null ? `${kpis.onTimeDelivery.toFixed(1)}%` : 'n/a'}`,
      `Cost/mile: ${kpis.costPerMile != null ? `$${kpis.costPerMile.toFixed(2)}` : 'n/a'}`,
      `Active shipments: ${kpis.activeShipments ?? 0}`,
      `Delayed/at-risk loads: ${kpis.delayedLoads ?? 0}`,
      `Avg dwell: ${kpis.avgDwellTime != null ? `${kpis.avgDwellTime.toFixed(1)}h` : 'n/a'}`,
    )
  }

  if (atRisk?.length) {
    lines.push('Shipments at risk:')
    atRisk.slice(0, 5).forEach(s => {
      lines.push(
        `- ${s.reference}: ${s.origin_city ?? '?'} → ${s.dest_city ?? '?'} | ${s.status} | carrier: ${s.carriers?.name ?? 'unassigned'}`,
      )
    })
  } else {
    lines.push('Shipments at risk: none')
  }

  if (alerts?.length) {
    lines.push('Active route alerts:')
    alerts.slice(0, 4).forEach(a => {
      lines.push(`- [${a.severity}] ${a.title} (${a.region})`)
    })
  } else {
    lines.push('Active route alerts: none')
  }

  if (pipeline) {
    lines.push(
      `EDI ingest success rate: ${pipeline.successRate?.toFixed(1) ?? 'n/a'}%`,
      `Last pipeline run: ${pipeline.lastRun ?? 'n/a'}`,
    )
  }

  return lines.join('\n')
}

export async function buildOperationalSnapshot(empresaId) {
  if (!empresaId) return ''

  const [kpis, atRisk, alerts, pipeline] = await Promise.all([
    getShipmentKPIs(empresaId),
    getShipmentsAtRisk(empresaId, 5),
    getRouteAlerts(empresaId),
    getPipelineHealth(empresaId),
  ])

  return formatOperationalSnapshot({ kpis, atRisk, alerts, pipeline })
}

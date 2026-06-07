/**
 * Control Tower data layer — Fase 2
 * Tables: shipments (OTD, cost_per_mile, load/unload times)
 */
export async function getShipmentKPIs(_empresa_id) {
  return { onTimeDelivery: null, costPerMile: null, avgDwellTime: null }
}

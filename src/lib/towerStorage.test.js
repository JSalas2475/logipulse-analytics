import { describe, it, expect } from 'vitest'
import { computeShipmentKPIs } from './towerStorage'

describe('computeShipmentKPIs', () => {
  it('computes OTD, cost/mile, dwell, and counts', () => {
    const kpis = computeShipmentKPIs([
      { status: 'in_transit', cost_per_mile: 2.0, dwell_hours: 2, on_time: null },
      { status: 'delayed', cost_per_mile: 3.0, dwell_hours: 6, on_time: false },
      { status: 'delivered', cost_per_mile: 2.5, dwell_hours: 4, on_time: true },
      { status: 'delivered', cost_per_mile: 2.5, dwell_hours: 4, on_time: true },
      { status: 'at_risk', cost_per_mile: null, dwell_hours: null, on_time: null },
    ])

    expect(kpis.onTimeDelivery).toBeCloseTo(66.67, 1)
    expect(kpis.costPerMile).toBeCloseTo(2.5)
    expect(kpis.avgDwellTime).toBeCloseTo(4)
    expect(kpis.activeShipments).toBe(3)
    expect(kpis.delayedLoads).toBe(2)
  })

  it('returns null for empty rows', () => {
    expect(computeShipmentKPIs([])).toBeNull()
    expect(computeShipmentKPIs(null)).toBeNull()
  })
})

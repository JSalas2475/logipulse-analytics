import { describe, it, expect } from 'vitest'
import { formatOperationalSnapshot } from './aiContextBuilder'

describe('formatOperationalSnapshot', () => {
  it('includes KPIs and at-risk shipments', () => {
    const text = formatOperationalSnapshot({
      kpis: {
        onTimeDelivery: 92.5,
        costPerMile: 2.45,
        activeShipments: 18,
        delayedLoads: 3,
        avgDwellTime: 4.2,
      },
      atRisk: [
        {
          reference: 'SHP-1001',
          origin_city: 'Dallas',
          dest_city: 'Chicago',
          status: 'delayed',
          carriers: { name: 'SwiftLine' },
        },
      ],
      alerts: [{ severity: 'high', title: 'Laredo customs delay', region: 'US-MX' }],
      pipeline: { successRate: 98.2, lastRun: '2026-06-07T12:00:00Z' },
    })

    expect(text).toContain('[LIVE OPERATIONAL SNAPSHOT]')
    expect(text).toContain('OTD: 92.5%')
    expect(text).toContain('Cost/mile: $2.45')
    expect(text).toContain('SHP-1001')
    expect(text).toContain('SwiftLine')
    expect(text).toContain('[high] Laredo customs delay')
    expect(text).toContain('EDI ingest success rate: 98.2%')
  })

  it('handles empty data gracefully', () => {
    const text = formatOperationalSnapshot({ kpis: null, atRisk: [], alerts: [], pipeline: null })
    expect(text).toContain('Shipments at risk: none')
    expect(text).toContain('Active route alerts: none')
  })
})

import { describe, it, expect } from 'vitest'
import { formatPercent, formatCurrency, severityVariant, shipmentStatusVariant } from './formatters'

describe('formatters', () => {
  it('formatPercent handles null', () => {
    expect(formatPercent(null)).toBe('—')
    expect(formatPercent(94.256)).toBe('94.3%')
  })

  it('formatCurrency formats USD', () => {
    expect(formatCurrency(45000)).toMatch(/\$45,000/)
  })

  it('maps severity to badge variants', () => {
    expect(severityVariant('critical')).toBe('error')
    expect(severityVariant('low')).toBe('neutral')
  })

  it('maps shipment status', () => {
    expect(shipmentStatusVariant('delayed')).toBe('warning')
    expect(shipmentStatusVariant('delivered')).toBe('success')
  })
})

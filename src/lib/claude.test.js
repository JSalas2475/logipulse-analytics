import { describe, it, expect } from 'vitest'
import { withEmpresaContext } from './ai'

describe('withEmpresaContext', () => {
  it('includes logistics fields in system prompt', () => {
    const result = withEmpresaContext('Base', {
      descripcion: 'Transporte LTL',
      flota: '150 tractores',
      lanes: 'Dallas-Chicago',
      carriers: 'SwiftLine, Gulf Haul',
      compliance: 'CTPAT',
      tono: 'Operational',
    })
    expect(result).toContain('Operation:')
    expect(result).toContain('Transporte LTL')
    expect(result).toContain('150 tractores')
    expect(result).toContain('Dallas-Chicago')
    expect(result).toContain('SwiftLine')
    expect(result).toContain('CTPAT')
    expect(result).toContain('Operational')
    expect(result).toContain('Base')
  })

  it('returns base when context is empty', () => {
    expect(withEmpresaContext('Solo base', {})).toBe('Solo base')
    expect(withEmpresaContext('Solo base', null)).toBe('Solo base')
  })
})

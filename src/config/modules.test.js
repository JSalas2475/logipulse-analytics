import { describe, it, expect } from 'vitest'
import { getModulesForSession, MODULES } from './modules'

describe('getModulesForSession', () => {
  it('returns admin modules for superadmin', () => {
    const mods = getModulesForSession({ rol: 'superadmin', modulos_asignados: [] })
    expect(mods.every(m => m.path.startsWith('/admin'))).toBe(true)
  })

  it('returns assigned logistics modules for usuario', () => {
    const mods = getModulesForSession({ rol: 'usuario', modulos_asignados: ['FIN', 'LGL'] })
    const ids = mods.map(m => m.id)
    expect(ids).toContain('dashboard')
    expect(ids).toContain('FIN')
    expect(ids).toContain('LGL')
    expect(ids).not.toContain('DPM')
  })

  it('includes alwaysVisible dashboard', () => {
    const mods = getModulesForSession({ rol: 'usuario', modulos_asignados: ['FIN'] })
    expect(mods.find(m => m.id === 'dashboard')).toBeTruthy()
  })

  it('includes ia and integraciones when assigned', () => {
    const mods = getModulesForSession({
      rol: 'usuario',
      modulos_asignados: ['FIN', 'LGL', 'DPM', 'ia', 'integraciones'],
    })
    const ids = mods.map(m => m.id)
    expect(ids).toContain('ia')
    expect(ids).toContain('integraciones')
    expect(ids).toContain('dashboard')
  })

  it('has no hidden legacy module ids', () => {
    const ids = MODULES.map(m => m.id)
    expect(ids).not.toContain('MKT')
    expect(ids).not.toContain('team')
    expect(ids).not.toContain('personal')
  })
})

import { describe, expect, it } from 'vitest'
import { COMPONENTS, adjacentComponent, getComponent, whatsappLink } from './index'

const REQUIRED_IDS = [
  'cpu',
  'ram',
  'storage',
  'raid',
  'motherboard',
  'psu',
  'fans',
  'nic',
  'gpu',
] as const

describe('serverComponents.json', () => {
  it('memuat seluruh 9 komponen wajib PRD dengan data lengkap', () => {
    expect(COMPONENTS).toHaveLength(9)
    const ids = COMPONENTS.map((c) => c.id)
    for (const req of REQUIRED_IDS) {
      expect(ids).toContain(req)
    }

    for (const comp of COMPONENTS) {
      expect(comp.name.length).toBeGreaterThan(0)
      expect(comp.fullName.length).toBeGreaterThan(0)
      expect(comp.salesPitch.length).toBeGreaterThan(0)
      expect(comp.benefit.length).toBeGreaterThan(0)
      expect(comp.specs.length).toBeGreaterThanOrEqual(2)
      expect(comp.model3d.glbNode.length).toBeGreaterThan(0)
      expect(comp.model3d.center).toHaveLength(3)
      expect(comp.model3d.explodedOffset).toHaveLength(3)
      expect(comp.model3d.cameraDirection).toHaveLength(3)
      expect(comp.model3d.cameraDistance).toBeGreaterThan(0)
    }
  })

  it('helper navigasi adjacentComponent melingkar dengan benar', () => {
    expect(adjacentComponent('cpu', -1)).toBe('gpu')
    expect(adjacentComponent('gpu', 1)).toBe('cpu')
    expect(getComponent('ram')?.name).toBe('RAM')
  })

  it('whatsappLink menghasilkan tautan wa.me terenkode', () => {
    const url = whatsappLink('Komponen: CPU')
    expect(url).toMatch(/^https:\/\/wa\.me\/\d+\?text=/)
    expect(decodeURIComponent(url)).toContain('Komponen: CPU')
  })
})

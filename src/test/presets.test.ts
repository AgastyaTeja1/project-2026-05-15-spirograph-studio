import { describe, it, expect } from 'vitest'
import { PRESETS, PRESET_CATEGORIES } from '../lib/presets'

describe('PRESETS', () => {
  it('has at least 10 presets', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(10)
  })

  it('every preset has required fields', () => {
    for (const preset of PRESETS) {
      expect(preset.id).toBeTruthy()
      expect(preset.name).toBeTruthy()
      expect(preset.description).toBeTruthy()
      expect(preset.category).toBeTruthy()
      expect(preset.params).toBeDefined()
      expect(preset.color).toBeDefined()
    }
  })

  it('all preset IDs are unique', () => {
    const ids = PRESETS.map((p) => p.id)
    const unique = new Set(ids)
    expect(unique.size).toBe(ids.length)
  })

  it('all presets have valid curve types', () => {
    const validTypes = ['hypotrochoid', 'epitrochoid', 'lissajous', 'rose', 'spirograph']
    for (const preset of PRESETS) {
      expect(validTypes).toContain(preset.params.type)
    }
  })

  it('all presets have valid color opacity (0-1)', () => {
    for (const preset of PRESETS) {
      expect(preset.color.opacity).toBeGreaterThanOrEqual(0)
      expect(preset.color.opacity).toBeLessThanOrEqual(1)
    }
  })

  it('all presets have valid stroke width', () => {
    for (const preset of PRESETS) {
      expect(preset.color.strokeWidth).toBeGreaterThan(0)
    }
  })
})

describe('PRESET_CATEGORIES', () => {
  it('includes "all" category', () => {
    const values = PRESET_CATEGORIES.map((c) => c.value)
    expect(values).toContain('all')
  })

  it('has at least 5 categories', () => {
    expect(PRESET_CATEGORIES.length).toBeGreaterThanOrEqual(5)
  })
})

import { describe, it, expect } from 'vitest'
import { getStrokeStyle, hexToRgb, defaultColorConfig, COLOR_SCHEMES } from '../lib/colors'
import type { ColorConfig } from '../types'

const mockCtx = {
  createLinearGradient: () => ({
    addColorStop: () => {},
  }),
} as unknown as CanvasRenderingContext2D

function makeConfig(override?: Partial<ColorConfig>): ColorConfig {
  return { ...defaultColorConfig(), ...override }
}

describe('getStrokeStyle', () => {
  it('solid returns hex + alpha', () => {
    const config = makeConfig({ scheme: 'solid', primaryColor: '#ff0000', opacity: 1 })
    const style = getStrokeStyle(config, 0.5, mockCtx)
    expect(typeof style).toBe('string')
    expect((style as string).startsWith('#ff0000')).toBe(true)
  })

  it('rainbow returns hsla string', () => {
    const config = makeConfig({ scheme: 'rainbow' })
    const style = getStrokeStyle(config, 0.5, mockCtx)
    expect(typeof style).toBe('string')
    expect((style as string).startsWith('hsla(')).toBe(true)
  })

  it('hue-shift returns hsla string', () => {
    const config = makeConfig({ scheme: 'hue-shift' })
    const style = getStrokeStyle(config, 0.3, mockCtx)
    expect(typeof style).toBe('string')
    expect((style as string).startsWith('hsla(')).toBe(true)
  })

  it('neon returns hsla string', () => {
    const config = makeConfig({ scheme: 'neon' })
    const style = getStrokeStyle(config, 0.7, mockCtx)
    expect(typeof style).toBe('string')
    expect((style as string).startsWith('hsla(')).toBe(true)
  })

  it('pastel returns hsla string', () => {
    const config = makeConfig({ scheme: 'pastel' })
    const style = getStrokeStyle(config, 0.9, mockCtx)
    expect(typeof style).toBe('string')
    expect((style as string).startsWith('hsla(')).toBe(true)
  })

  it('gradient returns gradient object', () => {
    const config = makeConfig({ scheme: 'gradient' })
    const style = getStrokeStyle(config, 0.5, mockCtx)
    expect(typeof style).toBe('object')
  })
})

describe('hexToRgb', () => {
  it('parses #ff0000 to red', () => {
    const rgb = hexToRgb('#ff0000')
    expect(rgb).not.toBeNull()
    expect(rgb!.r).toBe(255)
    expect(rgb!.g).toBe(0)
    expect(rgb!.b).toBe(0)
  })

  it('parses #00ff00 to green', () => {
    const rgb = hexToRgb('#00ff00')
    expect(rgb!.r).toBe(0)
    expect(rgb!.g).toBe(255)
    expect(rgb!.b).toBe(0)
  })

  it('parses without # prefix', () => {
    const rgb = hexToRgb('0000ff')
    expect(rgb!.b).toBe(255)
  })

  it('returns null for invalid hex', () => {
    const rgb = hexToRgb('invalid')
    expect(rgb).toBeNull()
  })
})

describe('defaultColorConfig', () => {
  it('returns valid config', () => {
    const cfg = defaultColorConfig()
    expect(cfg.opacity).toBeGreaterThan(0)
    expect(cfg.opacity).toBeLessThanOrEqual(1)
    expect(cfg.strokeWidth).toBeGreaterThan(0)
    expect(cfg.primaryColor).toMatch(/^#[0-9a-f]{6}$/i)
  })
})

describe('COLOR_SCHEMES', () => {
  it('has at least 4 schemes', () => {
    expect(COLOR_SCHEMES.length).toBeGreaterThanOrEqual(4)
  })

  it('all schemes have value and label', () => {
    for (const scheme of COLOR_SCHEMES) {
      expect(scheme.value).toBeTruthy()
      expect(scheme.label).toBeTruthy()
    }
  })
})

import { describe, it, expect } from 'vitest'
import { computePoint, computeAllPoints, getBoundingBox, computeTotalSteps } from '../lib/curves'
import type { CurveParams } from '../types'

const baseParams: CurveParams = {
  type: 'hypotrochoid',
  R: 5, r: 3, d: 4,
  A: 1, B: 1,
  a: 3, b: 2, delta: 0,
  k: 5, kDenominator: 1,
}

describe('computePoint', () => {
  it('returns a point with x and y for hypotrochoid at t=0', () => {
    const pt = computePoint(baseParams, 0, 100)
    expect(typeof pt.x).toBe('number')
    expect(typeof pt.y).toBe('number')
    expect(isFinite(pt.x)).toBe(true)
    expect(isFinite(pt.y)).toBe(true)
  })

  it('hypotrochoid at t=0 gives expected coordinates', () => {
    // x = (R-r)*cos(0) + d*cos(0) = (5-3) + 4 = 6
    const pt = computePoint(baseParams, 0, 1)
    expect(pt.x).toBeCloseTo(6, 5)
    expect(pt.y).toBeCloseTo(0, 5)
  })

  it('epitrochoid at t=0 gives expected coordinates', () => {
    const params: CurveParams = { ...baseParams, type: 'epitrochoid' }
    // x = (R+r)*cos(0) - d*cos(0) = (5+3) - 4 = 4
    const pt = computePoint(params, 0, 1)
    expect(pt.x).toBeCloseTo(4, 5)
    expect(pt.y).toBeCloseTo(0, 5)
  })

  it('lissajous at t=0 with delta=0 gives y=0', () => {
    const params: CurveParams = { ...baseParams, type: 'lissajous', a: 3, b: 2, delta: 0 }
    const pt = computePoint(params, 0, 1)
    expect(pt.y).toBeCloseTo(0, 5)
  })

  it('rose at t=0 gives point on x axis', () => {
    const params: CurveParams = { ...baseParams, type: 'rose', k: 3, kDenominator: 1 }
    const pt = computePoint(params, 0, 1)
    expect(pt.y).toBeCloseTo(0, 5)
  })

  it('scales output by scale factor', () => {
    const pt1 = computePoint(baseParams, 0, 1)
    const pt2 = computePoint(baseParams, 0, 2)
    expect(pt2.x).toBeCloseTo(pt1.x * 2, 4)
    expect(pt2.y).toBeCloseTo(pt1.y * 2, 4)
  })
})

describe('computeAllPoints', () => {
  it('returns totalSteps+1 points', () => {
    const points = computeAllPoints(baseParams, 100, 100)
    expect(points.length).toBe(101)
  })

  it('all points have finite coordinates', () => {
    const points = computeAllPoints(baseParams, 50, 100)
    for (const p of points) {
      expect(isFinite(p.x)).toBe(true)
      expect(isFinite(p.y)).toBe(true)
    }
  })

  it('first and last points are approximately equal for closed curves', () => {
    const points = computeAllPoints(baseParams, 1000, 100)
    expect(points[0].x).toBeCloseTo(points[points.length - 1].x, 0)
    expect(points[0].y).toBeCloseTo(points[points.length - 1].y, 0)
  })
})

describe('getBoundingBox', () => {
  it('returns zero box for empty array', () => {
    const bb = getBoundingBox([])
    expect(bb.width).toBe(0)
    expect(bb.height).toBe(0)
  })

  it('correctly computes bounding box', () => {
    const points = [
      { x: -5, y: -3 },
      { x: 7, y: 4 },
      { x: 2, y: -8 },
    ]
    const bb = getBoundingBox(points)
    expect(bb.minX).toBe(-5)
    expect(bb.maxX).toBe(7)
    expect(bb.minY).toBe(-8)
    expect(bb.maxY).toBe(4)
    expect(bb.width).toBe(12)
    expect(bb.height).toBe(12)
  })
})

describe('computeTotalSteps', () => {
  it('returns positive number for hypotrochoid', () => {
    const steps = computeTotalSteps(baseParams)
    expect(steps).toBeGreaterThan(0)
  })

  it('returns positive number for lissajous', () => {
    const params: CurveParams = { ...baseParams, type: 'lissajous', a: 3, b: 2 }
    const steps = computeTotalSteps(params)
    expect(steps).toBeGreaterThan(0)
  })

  it('rose curve with k=3 gives positive steps', () => {
    const params: CurveParams = { ...baseParams, type: 'rose', k: 3, kDenominator: 1 }
    const steps = computeTotalSteps(params)
    expect(steps).toBeGreaterThan(0)
  })

  it('caps at 50000 steps for complex curves', () => {
    const params: CurveParams = { ...baseParams, R: 997, r: 3 }
    const steps = computeTotalSteps(params)
    expect(steps).toBeLessThanOrEqual(50000)
  })
})

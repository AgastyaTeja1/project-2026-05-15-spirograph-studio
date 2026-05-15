import type { CurveParams, Point } from '../types'

/**
 * Returns the least common multiple step count needed so the curve closes.
 * Falls back to a large fixed step count for irrational ratios.
 */
function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a))
  b = Math.abs(Math.round(b))
  while (b > 0) {
    ;[a, b] = [b, a % b]
  }
  return a
}

export function computeTotalSteps(params: CurveParams): number {
  const STEPS_PER_CYCLE = 1000
  switch (params.type) {
    case 'hypotrochoid':
    case 'epitrochoid':
    case 'spirograph': {
      const rr = Math.abs(Math.round(params.r))
      const RR = Math.abs(Math.round(params.R))
      if (rr === 0 || RR === 0) return STEPS_PER_CYCLE
      const g = gcd(rr, RR)
      const cycles = rr / g
      return Math.min(cycles * STEPS_PER_CYCLE, 50000)
    }
    case 'lissajous': {
      const ag = gcd(Math.round(params.a), Math.round(params.b))
      const cycles = params.b / ag
      return Math.min(cycles * STEPS_PER_CYCLE, 20000)
    }
    case 'rose': {
      const n = Math.round(params.k)
      const d = Math.round(params.kDenominator) || 1
      const cycles = n % 2 === 0 ? d * 2 : d
      return Math.min(cycles * STEPS_PER_CYCLE, 40000)
    }
    default:
      return STEPS_PER_CYCLE
  }
}

export function computePoint(params: CurveParams, t: number, scale: number): Point {
  switch (params.type) {
    case 'hypotrochoid':
    case 'spirograph':
      return hypotrochoidPoint(params, t, scale)
    case 'epitrochoid':
      return epitrochoidPoint(params, t, scale)
    case 'lissajous':
      return lissajousPoint(params, t, scale)
    case 'rose':
      return rosePoint(params, t, scale)
    default:
      return { x: 0, y: 0 }
  }
}

function hypotrochoidPoint(p: CurveParams, t: number, scale: number): Point {
  const R = p.R * scale
  const r = p.r * scale
  const d = p.d * scale
  if (r === 0) return { x: 0, y: 0 }
  return {
    x: (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t),
    y: (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t),
  }
}

function epitrochoidPoint(p: CurveParams, t: number, scale: number): Point {
  const R = p.R * scale
  const r = p.r * scale
  const d = p.d * scale
  if (r === 0) return { x: 0, y: 0 }
  return {
    x: (R + r) * Math.cos(t) - d * Math.cos(((R + r) / r) * t),
    y: (R + r) * Math.sin(t) - d * Math.sin(((R + r) / r) * t),
  }
}

function lissajousPoint(p: CurveParams, t: number, scale: number): Point {
  const A = p.A * scale
  const B = p.B * scale
  return {
    x: A * Math.sin(p.a * t + p.delta),
    y: B * Math.sin(p.b * t),
  }
}

function rosePoint(p: CurveParams, t: number, scale: number): Point {
  const k = p.k / (p.kDenominator || 1)
  const r = scale * Math.cos(k * t)
  return {
    x: r * Math.cos(t),
    y: r * Math.sin(t),
  }
}

/** Compute the full set of points for a curve */
export function computeAllPoints(params: CurveParams, totalSteps: number, scale: number): Point[] {
  const points: Point[] = []
  const tMax = getTMax(params)
  for (let i = 0; i <= totalSteps; i++) {
    const t = (i / totalSteps) * tMax
    points.push(computePoint(params, t, scale))
  }
  return points
}

function getTMax(params: CurveParams): number {
  switch (params.type) {
    case 'hypotrochoid':
    case 'spirograph': {
      const rr = Math.round(Math.abs(params.r))
      const RR = Math.round(Math.abs(params.R))
      if (rr === 0 || RR === 0) return Math.PI * 2
      const g = gcd(rr, RR)
      return (2 * Math.PI * rr) / g
    }
    case 'epitrochoid': {
      const rr = Math.round(Math.abs(params.r))
      const RR = Math.round(Math.abs(params.R))
      if (rr === 0 || RR === 0) return Math.PI * 2
      const g = gcd(rr, RR)
      return (2 * Math.PI * rr) / g
    }
    case 'lissajous':
      return Math.PI * 2
    case 'rose': {
      const n = Math.round(params.k)
      const d = Math.round(params.kDenominator) || 1
      return n % 2 === 0 ? Math.PI * 2 * d : Math.PI * d
    }
    default:
      return Math.PI * 2
  }
}

/** Gear center position for visualisation */
export function computeGearCenter(params: CurveParams, t: number, scale: number): Point {
  const R = params.R * scale
  const r = params.r * scale
  switch (params.type) {
    case 'hypotrochoid':
    case 'spirograph':
      return {
        x: (R - r) * Math.cos(t),
        y: (R - r) * Math.sin(t),
      }
    case 'epitrochoid':
      return {
        x: (R + r) * Math.cos(t),
        y: (R + r) * Math.sin(t),
      }
    default:
      return { x: 0, y: 0 }
  }
}

/** Bounding box for auto-scaling */
export function getBoundingBox(points: Point[]): {
  minX: number; minY: number; maxX: number; maxY: number; width: number; height: number
} {
  if (points.length === 0) return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 }
  let minX = points[0].x, maxX = points[0].x
  let minY = points[0].y, maxY = points[0].y
  for (const p of points) {
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY }
}

import { useRef, useCallback } from 'react'
import { useStore } from '../store/useStore'
import { computePoint, computeTotalSteps } from '../lib/curves'
import { getStrokeStyle } from '../lib/colors'

export function useSpirographAnimation(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const rafRef = useRef<number | null>(null)

  const drawGear = useCallback(
    (ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, r: number, t: number, scale: number) => {
      const gearScale = scale
      const outerR = R * gearScale
      const innerR = r * gearScale
      const gearCx = (R - r) * gearScale * Math.cos(t)
      const gearCy = (R - r) * gearScale * Math.sin(t)

      ctx.save()
      ctx.globalAlpha = 0.15
      ctx.strokeStyle = '#8888ff'
      ctx.lineWidth = 1

      ctx.beginPath()
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2)
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(cx + gearCx, cy + gearCy, innerR, 0, Math.PI * 2)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + gearCx, cy + gearCy)
      ctx.stroke()

      ctx.restore()
    },
    [],
  )

  const render = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { layers, canvasSettings, isAnimating } = useStore.getState()
    const { backgroundColor, showGears, animationSpeed, zoom, panX, panY } = canvasSettings

    const W = canvas.width
    const H = canvas.height
    const cx = W / 2 + panX
    const cy = H / 2 + panY
    const scale = (Math.min(W, H) / 2) * 0.85 * zoom

    ctx.fillStyle = backgroundColor
    ctx.fillRect(0, 0, W, H)

    for (const layer of layers) {
      if (!layer.visible) continue

      ctx.save()
      ctx.globalCompositeOperation = layer.blendMode

      const stepsPerFrame = Math.max(1, Math.floor(animationSpeed * 5))

      if (isAnimating && !layer.complete) {
        const newStep = Math.min(layer.currentStep + stepsPerFrame, layer.totalSteps)

        for (let s = layer.currentStep; s <= newStep; s++) {
          if (s > layer.totalSteps) break
          const t = (s / layer.totalSteps) * getTMax(layer.params)
          const pt = computePoint(layer.params, t, scale)
          layer.points.push(pt)
        }

        if (newStep >= layer.totalSteps) {
          useStore.getState().setLayerComplete(layer.id, true)
        }
        useStore.getState().setLayerStep(layer.id, newStep)
      }

      // Draw all accumulated points
      if (layer.points.length > 1) {
        ctx.lineWidth = layer.color.strokeWidth
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        for (let i = 1; i < layer.points.length; i++) {
          const progress = i / layer.points.length
          const strokeStyle = getStrokeStyle(layer.color, progress, ctx)

          if (typeof strokeStyle === 'string') {
            ctx.strokeStyle = strokeStyle
          } else {
            ctx.strokeStyle = strokeStyle
          }

          ctx.beginPath()
          ctx.moveTo(cx + layer.points[i - 1].x, cy + layer.points[i - 1].y)
          ctx.lineTo(cx + layer.points[i].x, cy + layer.points[i].y)
          ctx.stroke()
        }
      }

      // Show gears for active animating layer
      if (showGears && isAnimating && !layer.complete && layer.id === useStore.getState().activeLayerId) {
        const t = (layer.currentStep / layer.totalSteps) * getTMax(layer.params)
        if (layer.params.type === 'hypotrochoid' || layer.params.type === 'spirograph' || layer.params.type === 'epitrochoid') {
          drawGear(ctx, cx, cy, layer.params.R, layer.params.r, t, scale / Math.max(layer.params.R, 1))
        }
      }

      ctx.restore()
    }
  }, [canvasRef, drawGear])

  const startLoop = useCallback(() => {
    const loop = () => {
      render()
      rafRef.current = requestAnimationFrame(loop)
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(loop)
  }, [render])

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const renderOnce = useCallback(() => {
    render()
  }, [render])

  return { startLoop, stopLoop, renderOnce }
}

function getTMax(params: { type: string; R: number; r: number; k: number; kDenominator: number; b: number; a: number }): number {
  const gcd = (a: number, b: number): number => {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b))
    while (b > 0) { [a, b] = [b, a % b] }
    return a
  }
  switch (params.type) {
    case 'hypotrochoid':
    case 'spirograph': {
      const rr = Math.round(Math.abs(params.r))
      const RR = Math.round(Math.abs(params.R))
      if (rr === 0 || RR === 0) return Math.PI * 2
      return (2 * Math.PI * rr) / gcd(rr, RR)
    }
    case 'epitrochoid': {
      const rr = Math.round(Math.abs(params.r))
      const RR = Math.round(Math.abs(params.R))
      if (rr === 0 || RR === 0) return Math.PI * 2
      return (2 * Math.PI * rr) / gcd(rr, RR)
    }
    case 'lissajous': return Math.PI * 2
    case 'rose': {
      const n = Math.round(params.k)
      const d = Math.round(params.kDenominator) || 1
      return n % 2 === 0 ? Math.PI * 2 * d : Math.PI * d
    }
    default: return Math.PI * 2
  }
}

// Expose for single-frame preview
export { computeTotalSteps }

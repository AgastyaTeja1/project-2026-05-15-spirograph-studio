import type { Layer, ExportOptions } from '../types'
import { computeAllPoints } from './curves'
import { getStrokeStyle } from './colors'

export function exportToPNG(
  canvas: HTMLCanvasElement,
  options: ExportOptions,
): void {
  const exportCanvas = document.createElement('canvas')
  exportCanvas.width = options.width
  exportCanvas.height = options.height
  const ctx = exportCanvas.getContext('2d')!

  ctx.fillStyle = options.backgroundColor
  ctx.fillRect(0, 0, options.width, options.height)

  const scale = Math.min(options.width, options.height) / Math.min(canvas.width, canvas.height)
  ctx.drawImage(canvas, 0, 0, options.width, options.height)

  const link = document.createElement('a')
  link.download = `spirograph-${Date.now()}.png`
  link.href = exportCanvas.toDataURL('image/png')
  link.click()

  void scale
}

export function exportToSVG(
  layers: Layer[],
  canvasSize: number,
  options: ExportOptions,
): void {
  const scale = canvasSize / 2 / 1.1
  const cx = options.width / 2
  const cy = options.height / 2
  const svgScale = options.width / canvasSize

  let paths = ''

  for (const layer of layers) {
    if (!layer.visible) continue

    const points = computeAllPoints(layer.params, layer.totalSteps, scale)
    if (points.length < 2) continue

    const offCanvas = document.createElement('canvas')
    offCanvas.width = 2
    offCanvas.height = 2
    const offCtx = offCanvas.getContext('2d')!

    let d = ''
    for (let i = 0; i < points.length; i++) {
      const px = cx + points[i].x * svgScale
      const py = cy + points[i].y * svgScale
      d += i === 0 ? `M ${px.toFixed(2)} ${py.toFixed(2)}` : ` L ${px.toFixed(2)} ${py.toFixed(2)}`
    }
    d += ' Z'

    const strokeStyle = getStrokeStyle(layer.color, 0.5, offCtx)
    const strokeColor = typeof strokeStyle === 'string' ? strokeStyle : layer.color.primaryColor

    paths += `<path d="${d}" stroke="${strokeColor}" stroke-width="${layer.color.strokeWidth}" fill="none" opacity="${layer.color.opacity}" />\n`
  }

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${options.width}" height="${options.height}" viewBox="0 0 ${options.width} ${options.height}">
  <rect width="${options.width}" height="${options.height}" fill="${options.backgroundColor}" />
  ${paths}
</svg>`

  const blob = new Blob([svg], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = `spirograph-${Date.now()}.svg`
  link.href = url
  link.click()
  URL.revokeObjectURL(url)
}

export function canvasToPNGDataURL(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png')
}

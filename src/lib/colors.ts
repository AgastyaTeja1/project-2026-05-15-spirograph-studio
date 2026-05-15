import type { ColorConfig, ColorScheme } from '../types'

export const COLOR_SCHEMES: { value: ColorScheme; label: string }[] = [
  { value: 'solid', label: 'Solid' },
  { value: 'rainbow', label: 'Rainbow' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'hue-shift', label: 'Hue Shift' },
  { value: 'neon', label: 'Neon Glow' },
  { value: 'pastel', label: 'Pastel' },
]

export function getStrokeStyle(
  config: ColorConfig,
  progress: number,
  ctx: CanvasRenderingContext2D,
): string | CanvasGradient {
  const alpha = Math.round(config.opacity * 255).toString(16).padStart(2, '0')

  switch (config.scheme) {
    case 'solid':
      return config.primaryColor + alpha

    case 'rainbow': {
      const hue = (progress * 360) % 360
      return `hsla(${hue}, 100%, 55%, ${config.opacity})`
    }

    case 'hue-shift': {
      const hue = (progress * 180) % 360
      return `hsla(${hue}, 85%, 60%, ${config.opacity})`
    }

    case 'neon': {
      const hue = (progress * 360) % 360
      return `hsla(${hue}, 100%, 70%, ${config.opacity})`
    }

    case 'pastel': {
      const hue = (progress * 360) % 360
      return `hsla(${hue}, 60%, 75%, ${config.opacity})`
    }

    case 'gradient': {
      const grad = ctx.createLinearGradient(-1, -1, 1, 1)
      grad.addColorStop(0, config.primaryColor + alpha)
      grad.addColorStop(1, config.secondaryColor + alpha)
      return grad
    }

    default:
      return config.primaryColor
  }
}

export const NEON_COLORS = [
  '#ff00ff', '#00ffff', '#ff0066', '#00ff88', '#ff6600',
  '#9900ff', '#00ccff', '#ffcc00', '#ff3399', '#33ff99',
]

export const PASTEL_COLORS = [
  '#ffb3ba', '#ffdfba', '#ffffba', '#baffc9', '#bae1ff',
  '#d4b3ff', '#ffd4e8', '#b3f0ff', '#d4ffb3', '#ffd4b3',
]

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}

export function defaultColorConfig(): ColorConfig {
  return {
    scheme: 'rainbow',
    primaryColor: '#ff00ff',
    secondaryColor: '#00ffff',
    opacity: 0.85,
    strokeWidth: 1.5,
  }
}

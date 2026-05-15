export type CurveType = 'hypotrochoid' | 'epitrochoid' | 'lissajous' | 'rose' | 'spirograph'

export type ColorScheme =
  | 'solid'
  | 'rainbow'
  | 'gradient'
  | 'hue-shift'
  | 'neon'
  | 'pastel'

export type BlendMode =
  | 'source-over'
  | 'screen'
  | 'multiply'
  | 'overlay'
  | 'lighten'
  | 'darken'

export interface CurveParams {
  type: CurveType
  // Hypotrochoid / Epitrochoid
  R: number   // outer circle radius
  r: number   // inner circle radius
  d: number   // pen distance from center of inner circle
  // Lissajous
  A: number   // x amplitude
  B: number   // y amplitude
  a: number   // x frequency
  b: number   // y frequency
  delta: number // phase delta (radians)
  // Rose
  k: number   // petal count ratio (n/d)
  kDenominator: number
}

export interface ColorConfig {
  scheme: ColorScheme
  primaryColor: string
  secondaryColor: string
  opacity: number
  strokeWidth: number
}

export interface Layer {
  id: string
  name: string
  visible: boolean
  locked: boolean
  params: CurveParams
  color: ColorConfig
  blendMode: BlendMode
  points: Point[]
  totalSteps: number
  currentStep: number
  animating: boolean
  complete: boolean
}

export interface Point {
  x: number
  y: number
}

export interface Preset {
  id: string
  name: string
  description: string
  category: PresetCategory
  params: CurveParams
  color: ColorConfig
  blendMode: BlendMode
  thumbnail?: string
}

export type PresetCategory =
  | 'stars'
  | 'flowers'
  | 'spirals'
  | 'lissajous'
  | 'abstract'
  | 'classic'

export interface CanvasSettings {
  width: number
  height: number
  backgroundColor: string
  showGrid: boolean
  showGears: boolean
  animationSpeed: number
  zoom: number
  panX: number
  panY: number
}

export interface AppState {
  layers: Layer[]
  activeLayerId: string | null
  canvasSettings: CanvasSettings
  isAnimating: boolean
  darkMode: boolean
  showPresets: boolean
  showLayers: boolean
}

export interface ExportOptions {
  format: 'png' | 'svg'
  width: number
  height: number
  backgroundColor: string
  includeGrid: boolean
}

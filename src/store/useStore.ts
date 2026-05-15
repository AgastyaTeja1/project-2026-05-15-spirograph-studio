import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { AppState, Layer, CurveParams, ColorConfig, BlendMode, CanvasSettings, Preset } from '../types'
import { computeTotalSteps } from '../lib/curves'
import { defaultColorConfig } from '../lib/colors'

function createLayer(overrides?: Partial<Layer>): Layer {
  const defaultParams: CurveParams = {
    type: 'hypotrochoid',
    R: 5, r: 3, d: 4,
    A: 1, B: 1,
    a: 3, b: 2, delta: 0,
    k: 5, kDenominator: 1,
  }
  const params = overrides?.params ?? defaultParams
  const totalSteps = computeTotalSteps(params)

  return {
    id: crypto.randomUUID(),
    name: `Layer ${Date.now()}`,
    visible: true,
    locked: false,
    params,
    color: defaultColorConfig(),
    blendMode: 'source-over',
    points: [],
    totalSteps,
    currentStep: 0,
    animating: false,
    complete: false,
    ...overrides,
  }
}

interface Actions {
  addLayer: () => void
  removeLayer: (id: string) => void
  duplicateLayer: (id: string) => void
  setActiveLayer: (id: string) => void
  updateLayerParams: (id: string, params: Partial<CurveParams>) => void
  updateLayerColor: (id: string, color: Partial<ColorConfig>) => void
  updateLayerBlendMode: (id: string, mode: BlendMode) => void
  toggleLayerVisibility: (id: string) => void
  toggleLayerLock: (id: string) => void
  renameLayer: (id: string, name: string) => void
  reorderLayers: (fromIdx: number, toIdx: number) => void
  applyPreset: (preset: Preset) => void

  startAnimation: () => void
  stopAnimation: () => void
  resetAnimation: () => void
  setLayerStep: (id: string, step: number) => void
  setLayerComplete: (id: string, complete: boolean) => void
  setLayerAnimating: (id: string, animating: boolean) => void

  updateCanvasSettings: (settings: Partial<CanvasSettings>) => void
  toggleDarkMode: () => void
  togglePresets: () => void
  toggleLayers: () => void

  clearCanvas: () => void
}

const DEFAULT_CANVAS: CanvasSettings = {
  width: 800,
  height: 800,
  backgroundColor: '#0a0a0f',
  showGrid: false,
  showGears: true,
  animationSpeed: 2,
  zoom: 1,
  panX: 0,
  panY: 0,
}

const initialLayer = createLayer({
  name: 'Layer 1',
  color: defaultColorConfig(),
})

export const useStore = create<AppState & Actions>()(
  immer((set) => ({
    layers: [initialLayer],
    activeLayerId: initialLayer.id,
    canvasSettings: DEFAULT_CANVAS,
    isAnimating: false,
    darkMode: true,
    showPresets: false,
    showLayers: true,

    addLayer: () =>
      set((state) => {
        const layer = createLayer({ name: `Layer ${state.layers.length + 1}` })
        state.layers.push(layer)
        state.activeLayerId = layer.id
      }),

    removeLayer: (id) =>
      set((state) => {
        const idx = state.layers.findIndex((l) => l.id === id)
        if (idx === -1) return
        state.layers.splice(idx, 1)
        if (state.activeLayerId === id) {
          state.activeLayerId = state.layers[Math.max(0, idx - 1)]?.id ?? null
        }
      }),

    duplicateLayer: (id) =>
      set((state) => {
        const source = state.layers.find((l) => l.id === id)
        if (!source) return
        const copy: Layer = {
          ...JSON.parse(JSON.stringify(source)) as Layer,
          id: crypto.randomUUID(),
          name: `${source.name} copy`,
          points: [],
          currentStep: 0,
          animating: false,
          complete: false,
        }
        state.layers.push(copy)
        state.activeLayerId = copy.id
      }),

    setActiveLayer: (id) => set((state) => { state.activeLayerId = id }),

    updateLayerParams: (id, params) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === id)
        if (!layer) return
        Object.assign(layer.params, params)
        layer.totalSteps = computeTotalSteps(layer.params)
        layer.points = []
        layer.currentStep = 0
        layer.complete = false
      }),

    updateLayerColor: (id, color) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === id)
        if (layer) Object.assign(layer.color, color)
      }),

    updateLayerBlendMode: (id, mode) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === id)
        if (layer) layer.blendMode = mode
      }),

    toggleLayerVisibility: (id) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === id)
        if (layer) layer.visible = !layer.visible
      }),

    toggleLayerLock: (id) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === id)
        if (layer) layer.locked = !layer.locked
      }),

    renameLayer: (id, name) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === id)
        if (layer) layer.name = name
      }),

    reorderLayers: (fromIdx, toIdx) =>
      set((state) => {
        const [removed] = state.layers.splice(fromIdx, 1)
        state.layers.splice(toIdx, 0, removed)
      }),

    applyPreset: (preset) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === state.activeLayerId)
        if (!layer) return
        layer.params = { ...preset.params }
        layer.color = { ...preset.color }
        layer.blendMode = preset.blendMode
        layer.totalSteps = computeTotalSteps(preset.params)
        layer.points = []
        layer.currentStep = 0
        layer.complete = false
      }),

    startAnimation: () => set((state) => { state.isAnimating = true }),
    stopAnimation: () => set((state) => { state.isAnimating = false }),

    resetAnimation: () =>
      set((state) => {
        state.isAnimating = false
        for (const layer of state.layers) {
          layer.points = []
          layer.currentStep = 0
          layer.complete = false
          layer.animating = false
        }
      }),

    setLayerStep: (id, step) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === id)
        if (layer) layer.currentStep = step
      }),

    setLayerComplete: (id, complete) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === id)
        if (layer) layer.complete = complete
      }),

    setLayerAnimating: (id, animating) =>
      set((state) => {
        const layer = state.layers.find((l) => l.id === id)
        if (layer) layer.animating = animating
      }),

    updateCanvasSettings: (settings) =>
      set((state) => { Object.assign(state.canvasSettings, settings) }),

    toggleDarkMode: () =>
      set((state) => {
        state.darkMode = !state.darkMode
        state.canvasSettings.backgroundColor = state.darkMode ? '#0a0a0f' : '#ffffff'
      }),

    togglePresets: () => set((state) => { state.showPresets = !state.showPresets }),
    toggleLayers: () => set((state) => { state.showLayers = !state.showLayers }),

    clearCanvas: () =>
      set((state) => {
        for (const layer of state.layers) {
          layer.points = []
          layer.currentStep = 0
          layer.complete = false
          layer.animating = false
        }
        state.isAnimating = false
      }),
  }))
)

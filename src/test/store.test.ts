import { describe, it, expect, beforeEach } from 'vitest'
import { useStore } from '../store/useStore'
import { PRESETS } from '../lib/presets'

beforeEach(() => {
  // Reset store to initial state
  const state = useStore.getState()
  state.clearCanvas()
})

describe('useStore – layers', () => {
  it('starts with one layer', () => {
    const { layers } = useStore.getState()
    expect(layers.length).toBeGreaterThanOrEqual(1)
  })

  it('addLayer increases layer count', () => {
    const before = useStore.getState().layers.length
    useStore.getState().addLayer()
    expect(useStore.getState().layers.length).toBe(before + 1)
  })

  it('removeLayer decreases layer count', () => {
    useStore.getState().addLayer()
    const layers = useStore.getState().layers
    const idToRemove = layers[layers.length - 1].id
    useStore.getState().removeLayer(idToRemove)
    expect(useStore.getState().layers.find((l) => l.id === idToRemove)).toBeUndefined()
  })

  it('duplicateLayer creates a copy', () => {
    const { layers } = useStore.getState()
    const sourceId = layers[0].id
    const before = layers.length
    useStore.getState().duplicateLayer(sourceId)
    expect(useStore.getState().layers.length).toBe(before + 1)
  })

  it('updateLayerParams updates params', () => {
    const { layers, activeLayerId } = useStore.getState()
    const layer = layers.find((l) => l.id === activeLayerId)!
    useStore.getState().updateLayerParams(layer.id, { R: 99 })
    const updated = useStore.getState().layers.find((l) => l.id === layer.id)!
    expect(updated.params.R).toBe(99)
  })

  it('updateLayerColor updates color', () => {
    const { layers, activeLayerId } = useStore.getState()
    const layer = layers.find((l) => l.id === activeLayerId)!
    useStore.getState().updateLayerColor(layer.id, { strokeWidth: 5 })
    const updated = useStore.getState().layers.find((l) => l.id === layer.id)!
    expect(updated.color.strokeWidth).toBe(5)
  })

  it('toggleLayerVisibility flips visibility', () => {
    const { layers, activeLayerId } = useStore.getState()
    const layer = layers.find((l) => l.id === activeLayerId)!
    const before = layer.visible
    useStore.getState().toggleLayerVisibility(layer.id)
    const updated = useStore.getState().layers.find((l) => l.id === layer.id)!
    expect(updated.visible).toBe(!before)
  })
})

describe('useStore – animation', () => {
  it('startAnimation sets isAnimating=true', () => {
    useStore.getState().startAnimation()
    expect(useStore.getState().isAnimating).toBe(true)
    useStore.getState().stopAnimation()
  })

  it('stopAnimation sets isAnimating=false', () => {
    useStore.getState().startAnimation()
    useStore.getState().stopAnimation()
    expect(useStore.getState().isAnimating).toBe(false)
  })

  it('resetAnimation clears points on all layers', () => {
    useStore.getState().setLayerStep(useStore.getState().layers[0].id, 100)
    useStore.getState().resetAnimation()
    for (const layer of useStore.getState().layers) {
      expect(layer.currentStep).toBe(0)
      expect(layer.complete).toBe(false)
    }
  })
})

describe('useStore – presets', () => {
  it('applyPreset updates active layer params', () => {
    const preset = PRESETS[0]
    const { activeLayerId } = useStore.getState()
    useStore.getState().applyPreset(preset)
    const layer = useStore.getState().layers.find((l) => l.id === activeLayerId)!
    expect(layer.params.type).toBe(preset.params.type)
  })
})

describe('useStore – settings', () => {
  it('toggleDarkMode flips darkMode', () => {
    const before = useStore.getState().darkMode
    useStore.getState().toggleDarkMode()
    expect(useStore.getState().darkMode).toBe(!before)
    useStore.getState().toggleDarkMode() // restore
  })

  it('updateCanvasSettings updates zoom', () => {
    useStore.getState().updateCanvasSettings({ zoom: 2.5 })
    expect(useStore.getState().canvasSettings.zoom).toBe(2.5)
    useStore.getState().updateCanvasSettings({ zoom: 1 })
  })
})

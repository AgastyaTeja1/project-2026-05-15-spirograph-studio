import { useRef, useEffect, useCallback } from 'react'
import { useStore } from '../store/useStore'
import { useSpirographAnimation } from '../hooks/useSpirographAnimation'

export function SpirographCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const isAnimating = useStore((s) => s.isAnimating)
  const { startLoop, stopLoop, renderOnce } = useSpirographAnimation(canvasRef)

  // Resize canvas to container
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const resize = () => {
      const { width, height } = container.getBoundingClientRect()
      const size = Math.min(width, height)
      canvas.width = size
      canvas.height = size
      renderOnce()
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)
    return () => ro.disconnect()
  }, [renderOnce])

  // Start / stop animation loop
  useEffect(() => {
    if (isAnimating) {
      startLoop()
    } else {
      stopLoop()
      renderOnce()
    }
    return () => stopLoop()
  }, [isAnimating, startLoop, stopLoop, renderOnce])

  // Re-render when store changes while not animating
  const layers = useStore((s) => s.layers)
  const canvasSettings = useStore((s) => s.canvasSettings)
  useEffect(() => {
    if (!isAnimating) renderOnce()
  }, [layers, canvasSettings, isAnimating, renderOnce])

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()
      const { zoom } = useStore.getState().canvasSettings
      const delta = e.deltaY > 0 ? -0.1 : 0.1
      useStore.getState().updateCanvasSettings({ zoom: Math.max(0.2, Math.min(5, zoom + delta)) })
    },
    [],
  )

  return (
    <div
      ref={containerRef}
      className="relative flex-1 flex items-center justify-center overflow-hidden"
      style={{ minHeight: 0 }}
    >
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full"
        style={{ imageRendering: 'pixelated', cursor: 'crosshair' }}
        onWheel={handleWheel}
      />
    </div>
  )
}

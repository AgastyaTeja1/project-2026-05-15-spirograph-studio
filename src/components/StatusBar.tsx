import { useStore } from '../store/useStore'

export function StatusBar() {
  const layers = useStore((s) => s.layers)
  const isAnimating = useStore((s) => s.isAnimating)
  const canvasSettings = useStore((s) => s.canvasSettings)
  const activeLayerId = useStore((s) => s.activeLayerId)

  const activeLayer = layers.find((l) => l.id === activeLayerId)
  const progress = activeLayer
    ? Math.round((activeLayer.currentStep / Math.max(activeLayer.totalSteps, 1)) * 100)
    : 0

  const completedLayers = layers.filter((l) => l.complete).length
  const totalLayers = layers.length

  return (
    <footer className="flex items-center justify-between px-4 py-1.5 border-t border-white/10 flex-shrink-0 text-xs text-slate-500">
      <div className="flex items-center gap-4">
        <span>
          Layers: {completedLayers}/{totalLayers} done
        </span>
        {activeLayer && (
          <span>
            Steps: {activeLayer.currentStep.toLocaleString()} / {activeLayer.totalSteps.toLocaleString()}
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {isAnimating && (
          <div className="flex items-center gap-2">
            <div className="w-20 h-1 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-violet-400">{progress}%</span>
          </div>
        )}
        <span>Zoom: {Math.round(canvasSettings.zoom * 100)}%</span>
        <span className={isAnimating ? 'text-emerald-400 animate-pulse' : 'text-slate-600'}>
          {isAnimating ? '● Drawing' : '◯ Idle'}
        </span>
      </div>
    </footer>
  )
}

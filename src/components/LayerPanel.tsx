import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store/useStore'

export function LayerPanel() {
  const layers = useStore((s) => s.layers)
  const activeLayerId = useStore((s) => s.activeLayerId)
  const showLayers = useStore((s) => s.showLayers)
  const store = useStore()

  if (!showLayers) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-t border-white/10 flex-shrink-0"
      style={{ background: 'rgba(10,10,20,0.8)', backdropFilter: 'blur(12px)' }}
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
        <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Layers</h2>
        <button
          onClick={store.addLayer}
          className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1 px-2 py-0.5 rounded border border-violet-500/30 hover:bg-violet-500/10"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add
        </button>
      </div>

      <div className="max-h-36 overflow-y-auto">
        <AnimatePresence initial={false}>
          {layers.map((layer) => (
            <motion.div
              key={layer.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onClick={() => store.setActiveLayer(layer.id)}
              className={`flex items-center gap-2 px-3 py-2 cursor-pointer transition-all border-b border-white/5 ${
                activeLayerId === layer.id
                  ? 'bg-violet-500/15 border-l-2 border-l-violet-500'
                  : 'hover:bg-white/5 border-l-2 border-l-transparent'
              }`}
            >
              {/* Visibility */}
              <button
                onClick={(e) => { e.stopPropagation(); store.toggleLayerVisibility(layer.id) }}
                className={`transition-colors ${layer.visible ? 'text-slate-300' : 'text-slate-600'}`}
                title="Toggle visibility"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {layer.visible ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  )}
                </svg>
              </button>

              {/* Color swatch */}
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ background: layer.color.primaryColor }}
              />

              {/* Name */}
              <span className="text-xs text-slate-300 flex-1 truncate">{layer.name}</span>

              {/* Status */}
              {layer.complete ? (
                <span className="text-xs text-emerald-500">✓</span>
              ) : layer.animating ? (
                <span className="text-xs text-amber-400 animate-pulse">...</span>
              ) : null}

              {/* Duplicate */}
              <button
                onClick={(e) => { e.stopPropagation(); store.duplicateLayer(layer.id) }}
                className="text-slate-600 hover:text-slate-300 transition-colors"
                title="Duplicate"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>

              {/* Delete */}
              {layers.length > 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); store.removeLayer(layer.id) }}
                  className="text-slate-600 hover:text-rose-400 transition-colors"
                  title="Delete layer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

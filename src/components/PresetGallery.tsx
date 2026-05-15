import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store/useStore'
import { PRESETS, PRESET_CATEGORIES } from '../lib/presets'
import type { PresetCategory } from '../types'

export function PresetGallery() {
  const showPresets = useStore((s) => s.showPresets)
  const store = useStore()
  const [activeCategory, setActiveCategory] = useState<'all' | PresetCategory>('all')
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  if (!showPresets) return null

  const filtered =
    activeCategory === 'all' ? PRESETS : PRESETS.filter((p) => p.category === activeCategory)

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="w-72 border-r border-white/10 flex flex-col flex-shrink-0 overflow-hidden"
        style={{ background: 'rgba(10,10,20,0.85)', backdropFilter: 'blur(12px)' }}
      >
        <div className="p-3 border-b border-white/10">
          <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Presets</h2>
          {/* Category filter */}
          <div className="flex flex-wrap gap-1">
            {PRESET_CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setActiveCategory(cat.value as 'all' | PresetCategory)}
                className={`px-2 py-0.5 rounded text-xs transition-all ${
                  activeCategory === cat.value
                    ? 'bg-violet-500/30 text-violet-300 border border-violet-500/50'
                    : 'text-slate-500 border border-white/10 hover:text-slate-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="grid grid-cols-2 gap-2">
            {filtered.map((preset) => (
              <motion.button
                key={preset.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onHoverStart={() => setHoveredId(preset.id)}
                onHoverEnd={() => setHoveredId(null)}
                onClick={() => {
                  store.applyPreset(preset)
                  store.resetAnimation()
                }}
                className="relative rounded-lg overflow-hidden border border-white/10 hover:border-violet-500/50 transition-all group text-left"
                style={{ aspectRatio: '1' }}
              >
                {/* Gradient preview */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `radial-gradient(circle at 50% 50%, ${preset.color.primaryColor}40, ${preset.color.secondaryColor}20, transparent 70%)`,
                  }}
                />

                {/* Animated pattern preview */}
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    background: `conic-gradient(from 0deg at 50% 50%, ${preset.color.primaryColor}30, ${preset.color.secondaryColor}30, ${preset.color.primaryColor}30)`,
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-full opacity-60"
                    style={{
                      background: `radial-gradient(circle, ${preset.color.primaryColor}, transparent)`,
                      filter: 'blur(4px)',
                    }}
                  />
                </div>

                {/* Label */}
                <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-gradient-to-t from-black/80 to-transparent">
                  <p className="text-xs text-white font-medium truncate">{preset.name}</p>
                </div>

                {/* Hover overlay */}
                {hoveredId === preset.id && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 flex items-center justify-center bg-black/50"
                  >
                    <span className="text-xs text-white font-medium px-2 py-1 rounded bg-violet-500/50 border border-violet-500/50">
                      Apply
                    </span>
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

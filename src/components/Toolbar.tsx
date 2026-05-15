import { motion } from 'framer-motion'
import { useStore } from '../store/useStore'
import { exportToPNG, exportToSVG } from '../lib/export'
import { useRef } from 'react'

export function Toolbar() {
  const isAnimating = useStore((s) => s.isAnimating)
  const darkMode = useStore((s) => s.darkMode)
  const showPresets = useStore((s) => s.showPresets)
  const showLayers = useStore((s) => s.showLayers)
  const layers = useStore((s) => s.layers)
  const canvasSettings = useStore((s) => s.canvasSettings)
  const store = useStore()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  function getCanvas(): HTMLCanvasElement | null {
    return document.querySelector('canvas')
  }

  function handlePlay() {
    if (isAnimating) {
      store.stopAnimation()
    } else {
      store.startAnimation()
    }
  }

  function handleReset() {
    store.resetAnimation()
  }

  function handleExportPNG() {
    const canvas = getCanvas()
    if (!canvas) return
    exportToPNG(canvas, {
      format: 'png',
      width: 1200,
      height: 1200,
      backgroundColor: canvasSettings.backgroundColor,
      includeGrid: false,
    })
  }

  function handleExportSVG() {
    exportToSVG(layers, 800, {
      format: 'svg',
      width: 1200,
      height: 1200,
      backgroundColor: canvasSettings.backgroundColor,
      includeGrid: false,
    })
  }

  void canvasRef

  const allComplete = layers.every((l) => l.complete)

  return (
    <header className="flex items-center justify-between px-4 py-2 border-b border-white/10 backdrop-blur-md bg-black/40 z-10 flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-lg">
          S
        </div>
        <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400 text-lg hidden sm:block">
          Spirograph Studio
        </span>
      </div>

      {/* Main controls */}
      <div className="flex items-center gap-2">
        {/* Play/Pause */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handlePlay}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-medium text-sm transition-all ${
            isAnimating
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
              : 'bg-violet-500/20 text-violet-300 border border-violet-500/40 hover:bg-violet-500/30'
          }`}
        >
          {isAnimating ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <rect x="4" y="4" width="4" height="12" rx="1" />
              <rect x="12" y="4" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
            </svg>
          )}
          <span className="hidden sm:inline">{isAnimating ? 'Pause' : allComplete ? 'Replay' : 'Draw'}</span>
        </motion.button>

        {/* Reset */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white border border-white/10 hover:border-white/20 transition-all"
          title="Reset"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span className="hidden sm:inline">Reset</span>
        </motion.button>

        {/* Speed */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hidden md:flex">
          <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <input
            type="range"
            min="1"
            max="10"
            step="0.5"
            value={canvasSettings.animationSpeed}
            onChange={(e) => store.updateCanvasSettings({ animationSpeed: parseFloat(e.target.value) })}
            className="w-20 accent-violet-500"
            title="Animation speed"
          />
        </div>

        <div className="w-px h-6 bg-white/10 hidden sm:block" />

        {/* Gears toggle */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => store.updateCanvasSettings({ showGears: !canvasSettings.showGears })}
          className={`p-1.5 rounded-lg text-sm transition-all ${
            canvasSettings.showGears
              ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30'
              : 'text-slate-500 border border-white/10 hover:text-slate-300'
          }`}
          title="Toggle gear preview"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </motion.button>

        {/* Presets toggle */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={store.togglePresets}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all ${
            showPresets
              ? 'text-violet-400 bg-violet-500/10 border border-violet-500/30'
              : 'text-slate-400 border border-white/10 hover:text-slate-200'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
          <span className="hidden sm:inline">Presets</span>
        </motion.button>

        {/* Layers toggle */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={store.toggleLayers}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all ${
            showLayers
              ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30'
              : 'text-slate-400 border border-white/10 hover:text-slate-200'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span className="hidden sm:inline">Layers</span>
        </motion.button>

        <div className="w-px h-6 bg-white/10 hidden sm:block" />

        {/* Export PNG */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleExportPNG}
          className="px-3 py-1.5 rounded-lg text-xs text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/10 transition-all hidden sm:block"
          title="Export PNG"
        >
          PNG
        </motion.button>

        {/* Export SVG */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleExportSVG}
          className="px-3 py-1.5 rounded-lg text-xs text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/10 transition-all hidden sm:block"
          title="Export SVG"
        >
          SVG
        </motion.button>

        {/* Dark mode */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={store.toggleDarkMode}
          className="p-1.5 rounded-lg text-slate-400 border border-white/10 hover:text-slate-200 transition-all"
          title="Toggle background"
        >
          {darkMode ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </motion.button>
      </div>
    </header>
  )
}

import { motion } from 'framer-motion'
import { useStore } from '../store/useStore'
import type { CurveType, ColorScheme, BlendMode } from '../types'
import { COLOR_SCHEMES } from '../lib/colors'

const CURVE_TYPES: { value: CurveType; label: string }[] = [
  { value: 'hypotrochoid', label: 'Hypotrochoid' },
  { value: 'epitrochoid', label: 'Epitrochoid' },
  { value: 'lissajous', label: 'Lissajous' },
  { value: 'rose', label: 'Rose Curve' },
]

const BLEND_MODES: { value: BlendMode; label: string }[] = [
  { value: 'source-over', label: 'Normal' },
  { value: 'screen', label: 'Screen' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'lighten', label: 'Lighten' },
  { value: 'darken', label: 'Darken' },
]

function SliderRow({
  label, value, min, max, step = 1, onChange, disabled,
}: {
  label: string; value: number; min: number; max: number; step?: number
  onChange: (v: number) => void; disabled?: boolean
}) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs text-slate-400 w-8 flex-shrink-0">{label}</label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1 accent-violet-500 disabled:opacity-30"
      />
      <span className="text-xs text-slate-300 w-8 text-right tabular-nums">{Number(value).toFixed(step < 1 ? 2 : 0)}</span>
    </div>
  )
}

export function ControlPanel() {
  const activeLayerId = useStore((s) => s.activeLayerId)
  const layers = useStore((s) => s.layers)
  const store = useStore()

  const layer = layers.find((l) => l.id === activeLayerId)
  if (!layer) {
    return (
      <div className="w-64 border-l border-white/10 p-4 flex-shrink-0 text-slate-500 text-sm flex items-center justify-center">
        No layer selected
      </div>
    )
  }

  const { params, color } = layer

  const isHypoEpi = params.type === 'hypotrochoid' || params.type === 'epitrochoid' || params.type === 'spirograph'
  const isLissajous = params.type === 'lissajous'
  const isRose = params.type === 'rose'

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="w-64 border-l border-white/10 flex flex-col flex-shrink-0 overflow-y-auto"
      style={{ background: 'rgba(10,10,20,0.8)', backdropFilter: 'blur(12px)' }}
    >
      <div className="p-3 border-b border-white/10">
        <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Curve Parameters</h2>
      </div>

      <div className="p-3 space-y-4 flex-1">
        {/* Curve type */}
        <div>
          <label className="text-xs text-slate-400 block mb-1.5">Type</label>
          <div className="grid grid-cols-2 gap-1">
            {CURVE_TYPES.map((ct) => (
              <button
                key={ct.value}
                onClick={() => store.updateLayerParams(layer.id, { type: ct.value })}
                className={`px-2 py-1.5 rounded text-xs transition-all ${
                  params.type === ct.value
                    ? 'bg-violet-500/30 text-violet-300 border border-violet-500/50'
                    : 'text-slate-400 border border-white/10 hover:text-slate-200 hover:border-white/20'
                }`}
              >
                {ct.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hypotrochoid / Epitrochoid params */}
        {isHypoEpi && (
          <div className="space-y-2">
            <label className="text-xs text-slate-400 block">Gear Parameters</label>
            <SliderRow label="R" value={params.R} min={1} max={20} step={1} onChange={(v) => store.updateLayerParams(layer.id, { R: v })} />
            <SliderRow label="r" value={params.r} min={1} max={15} step={1} onChange={(v) => store.updateLayerParams(layer.id, { r: v })} />
            <SliderRow label="d" value={params.d} min={0.5} max={20} step={0.5} onChange={(v) => store.updateLayerParams(layer.id, { d: v })} />
          </div>
        )}

        {/* Lissajous params */}
        {isLissajous && (
          <div className="space-y-2">
            <label className="text-xs text-slate-400 block">Frequencies</label>
            <SliderRow label="a" value={params.a} min={1} max={20} step={1} onChange={(v) => store.updateLayerParams(layer.id, { a: v })} />
            <SliderRow label="b" value={params.b} min={1} max={20} step={1} onChange={(v) => store.updateLayerParams(layer.id, { b: v })} />
            <SliderRow label="δ" value={params.delta} min={0} max={Math.PI * 2} step={0.05} onChange={(v) => store.updateLayerParams(layer.id, { delta: v })} />
          </div>
        )}

        {/* Rose params */}
        {isRose && (
          <div className="space-y-2">
            <label className="text-xs text-slate-400 block">Petal Ratio k = n/d</label>
            <SliderRow label="n" value={params.k} min={1} max={20} step={1} onChange={(v) => store.updateLayerParams(layer.id, { k: v })} />
            <SliderRow label="d" value={params.kDenominator} min={1} max={10} step={1} onChange={(v) => store.updateLayerParams(layer.id, { kDenominator: v })} />
          </div>
        )}

        <div className="border-t border-white/10 pt-3">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Color</h3>

          {/* Color scheme */}
          <div className="mb-3">
            <label className="text-xs text-slate-400 block mb-1.5">Scheme</label>
            <div className="grid grid-cols-3 gap-1">
              {COLOR_SCHEMES.map((s) => (
                <button
                  key={s.value}
                  onClick={() => store.updateLayerColor(layer.id, { scheme: s.value as ColorScheme })}
                  className={`px-2 py-1.5 rounded text-xs transition-all ${
                    color.scheme === s.value
                      ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                      : 'text-slate-400 border border-white/10 hover:text-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Primary color */}
          <div className="flex items-center gap-2 mb-2">
            <label className="text-xs text-slate-400 flex-1">Primary</label>
            <input
              type="color"
              value={color.primaryColor}
              onChange={(e) => store.updateLayerColor(layer.id, { primaryColor: e.target.value })}
              className="w-8 h-6 rounded cursor-pointer border border-white/10"
            />
          </div>

          {/* Secondary color (for gradient) */}
          {color.scheme === 'gradient' && (
            <div className="flex items-center gap-2 mb-2">
              <label className="text-xs text-slate-400 flex-1">Secondary</label>
              <input
                type="color"
                value={color.secondaryColor}
                onChange={(e) => store.updateLayerColor(layer.id, { secondaryColor: e.target.value })}
                className="w-8 h-6 rounded cursor-pointer border border-white/10"
              />
            </div>
          )}

          {/* Opacity */}
          <SliderRow
            label="α"
            value={color.opacity}
            min={0.05}
            max={1}
            step={0.05}
            onChange={(v) => store.updateLayerColor(layer.id, { opacity: v })}
          />

          {/* Stroke width */}
          <div className="mt-2">
            <SliderRow
              label="px"
              value={color.strokeWidth}
              min={0.5}
              max={6}
              step={0.5}
              onChange={(v) => store.updateLayerColor(layer.id, { strokeWidth: v })}
            />
          </div>
        </div>

        {/* Blend mode */}
        <div className="border-t border-white/10 pt-3">
          <label className="text-xs text-slate-400 block mb-1.5">Blend Mode</label>
          <select
            value={layer.blendMode}
            onChange={(e) => store.updateLayerBlendMode(layer.id, e.target.value as BlendMode)}
            className="w-full bg-white/5 border border-white/10 rounded px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-violet-500/50"
          >
            {BLEND_MODES.map((bm) => (
              <option key={bm.value} value={bm.value}>{bm.label}</option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  )
}

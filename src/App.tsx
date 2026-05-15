import { Toolbar } from './components/Toolbar'
import { SpirographCanvas } from './components/SpirographCanvas'
import { ControlPanel } from './components/ControlPanel'
import { LayerPanel } from './components/LayerPanel'
import { PresetGallery } from './components/PresetGallery'
import { StatusBar } from './components/StatusBar'
import { useStore } from './store/useStore'

export default function App() {
  const darkMode = useStore((s) => s.darkMode)
  const showPresets = useStore((s) => s.showPresets)

  return (
    <div
      className={`flex flex-col h-screen w-screen overflow-hidden ${darkMode ? 'dark' : ''}`}
      style={{ background: darkMode ? '#070710' : '#f0f0f8' }}
    >
      <Toolbar />

      <div className="flex flex-1 overflow-hidden min-h-0">
        {showPresets && <PresetGallery />}

        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <SpirographCanvas />
          <LayerPanel />
        </div>

        <ControlPanel />
      </div>

      <StatusBar />
    </div>
  )
}

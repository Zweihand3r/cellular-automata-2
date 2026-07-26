import { AutomataCanvas } from './app/AutomataCanvas';
import { CaConsole } from './app/console/CaConsole';
import { FpsCounter } from './app/FpsCounter';
import { ThemeVariables } from './app/ThemeVariables';
import { useInstrumentShortcuts } from './app/useInstrumentShortcuts';
import { VolumeAutomataCanvas } from './app/VolumeAutomataCanvas';
import { ControlPanel } from './controls/ControlPanel';
import { useInstrumentModeStore } from './state/useInstrumentModeStore';
import { useUiStore } from './state/useUiStore';
import './App.css';

function App() {
  useInstrumentShortcuts();
  const instrumentMode = useInstrumentModeStore(
    (state) => state.instrumentMode,
  );
  const isControlPanelDocked = useUiStore((state) => state.isControlPanelDocked);

  return (
    <main className={`instrument-shell ${isControlPanelDocked ? 'is-panel-docked' : ''}`}>
      <ThemeVariables />
      {instrumentMode === '3d'
        ? <VolumeAutomataCanvas />
        : <AutomataCanvas />}
      <FpsCounter />
      <ControlPanel />
      <CaConsole />
    </main>
  );
}

export default App;

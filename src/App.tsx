import { AutomataCanvas } from './app/AutomataCanvas';
import { CaConsole } from './app/CaConsole';
import { ThemeVariables } from './app/ThemeVariables';
import { useInstrumentShortcuts } from './app/useInstrumentShortcuts';
import { ControlPanel } from './controls/ControlPanel';
import { useUiStore } from './state/useUiStore';
import './App.css';

function App() {
  useInstrumentShortcuts();
  const isControlPanelDocked = useUiStore((state) => state.isControlPanelDocked);

  return (
    <main className={`instrument-shell ${isControlPanelDocked ? 'is-panel-docked' : ''}`}>
      <ThemeVariables />
      <AutomataCanvas />
      <ControlPanel />
      <CaConsole />
    </main>
  );
}

export default App;

import { AutomataCanvas } from './app/AutomataCanvas';
import { ThemeVariables } from './app/ThemeVariables';
import { useInstrumentShortcuts } from './app/useInstrumentShortcuts';
import { ControlPanel } from './controls/ControlPanel';
import './App.css';

function App() {
  useInstrumentShortcuts();

  return (
    <main className="instrument-shell">
      <ThemeVariables />
      <AutomataCanvas />
      <ControlPanel />
    </main>
  );
}

export default App;

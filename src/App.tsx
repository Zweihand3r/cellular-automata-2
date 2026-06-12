import { AutomataCanvas } from './app/AutomataCanvas';
import { ControlPanel } from './controls/ControlPanel';
import './App.css';

function App() {
  return (
    <main className="instrument-shell">
      <AutomataCanvas />
      <ControlPanel />
    </main>
  );
}

export default App;

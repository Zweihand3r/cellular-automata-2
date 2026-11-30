import { useEffect } from 'react';
import { AutomataCanvas } from './app/AutomataCanvas';
import { CaConsole } from './app/console/CaConsole';
import { FpsCounter } from './app/FpsCounter';
import { NotificationCenter } from './app/notifications/NotificationCenter';
import { useRuleSafetyNotifications } from './app/notifications/useRuleSafetyNotifications';
import { RecordingIndicator } from './app/RecordingIndicator';
import { ThemeVariables } from './app/ThemeVariables';
import { useInstrumentShortcuts } from './app/shortcuts/useInstrumentShortcuts';
import { VolumeAutomataCanvas } from './app/VolumeAutomataCanvas';
import { ControlPanel } from './controls/ControlPanel';
import { useInstrumentModeStore } from './state/useInstrumentModeStore';
import { useUiStore } from './state/useUiStore';
import { useUserPatternStore } from './state/useUserPatternStore';
import './App.css';

function App() {
  useInstrumentShortcuts();
  useRuleSafetyNotifications();
  useEffect(() => { void useUserPatternStore.getState().load(); }, []);
  const instrumentMode = useInstrumentModeStore(
    (state) => state.instrumentMode,
  );
  const isControlPanelDocked = useUiStore(
    (state) => state.controlPanelMode === 'docked',
  );

  return (
    <main className={`instrument-shell ${isControlPanelDocked ? 'is-panel-docked' : ''}`}>
      <ThemeVariables />
      {instrumentMode === '3d'
        ? <VolumeAutomataCanvas />
        : <AutomataCanvas />}
      <FpsCounter />
      <RecordingIndicator />
      <ControlPanel />
      <CaConsole />
      <NotificationCenter />
    </main>
  );
}

export default App;

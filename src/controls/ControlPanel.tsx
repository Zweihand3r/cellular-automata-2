import { useState } from 'react';
import { HomeScreen } from './screens/HomeScreen';
import { RulePresetsScreen } from './screens/RulePresetsScreen';
import './ControlPanel.css';

export type ControlPanelScreen = 'home' | 'rule-presets';

export function ControlPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [screen, setScreen] = useState<ControlPanelScreen>('home');

  const closePanel = () => {
    setIsOpen(false);
    setScreen('home');
  };

  return (
    <>
      <button
        type="button"
        className="controls-toggle"
        aria-expanded={isOpen}
        aria-controls="transport-panel"
        aria-label="Open controls"
        onClick={() => setIsOpen(true)}
      />

      {isOpen && (
        <section id="transport-panel" className="control-panel" aria-label="Instrument controls">
          {screen === 'home' ? (
            <HomeScreen
              onClose={closePanel}
              onRulePresetsOpen={() => setScreen('rule-presets')}
            />
          ) : (
            <RulePresetsScreen
              onBack={() => setScreen('home')}
              onClose={closePanel}
            />
          )}
        </section>
      )}
    </>
  );
}

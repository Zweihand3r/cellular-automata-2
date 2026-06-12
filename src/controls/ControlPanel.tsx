import { useState } from 'react';
import type { LifeLikeRule, NeighborCount } from '../simulation/rules/lifeLikeRule';
import { useInstrumentStore } from '../state/useInstrumentStore';
import { HomeScreen } from './screens/HomeScreen';
import { RulePresetsScreen } from './screens/RulePresetsScreen';
import './ControlPanel.css';

export type ControlPanelScreen = 'home' | 'rule-presets';

export type ControlPanelActions = {
  togglePlaying: () => void;
  randomize: () => void;
  setSpeed: (speed: number) => void;
  setCellSize: (cellSize: number) => void;
  setWrapGrid: (wrapGrid: boolean) => void;
  toggleBirthCount: (count: NeighborCount) => void;
  toggleSurvivalCount: (count: NeighborCount) => void;
  selectRulePreset: (rule: LifeLikeRule) => void;
};

export function ControlPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [screen, setScreen] = useState<ControlPanelScreen>('home');
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const speed = useInstrumentStore((state) => state.speed);
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const rule = useInstrumentStore((state) => state.rule);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const actions: ControlPanelActions = {
    randomize: useInstrumentStore((state) => state.randomize),
    selectRulePreset: useInstrumentStore((state) => state.selectRulePreset),
    setCellSize: useInstrumentStore((state) => state.setCellSize),
    setSpeed: useInstrumentStore((state) => state.setSpeed),
    setWrapGrid: useInstrumentStore((state) => state.setWrapGrid),
    toggleBirthCount: useInstrumentStore((state) => state.toggleBirthCount),
    togglePlaying: useInstrumentStore((state) => state.togglePlaying),
    toggleSurvivalCount: useInstrumentStore((state) => state.toggleSurvivalCount),
  };
  const state = {
    cellSize,
    gridMetrics,
    isPlaying,
    rule,
    speed,
    wrapGrid,
  };

  const closePanel = () => {
    setIsOpen(false);
    setScreen('home');
  };

  const selectRulePreset = (rule: LifeLikeRule) => {
    actions.selectRulePreset(rule);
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
              actions={actions}
              onClose={closePanel}
              onRulePresetsOpen={() => setScreen('rule-presets')}
              state={state}
            />
          ) : (
            <RulePresetsScreen
              currentRule={rule}
              onBack={() => setScreen('home')}
              onClose={closePanel}
              onPresetSelect={selectRulePreset}
            />
          )}
        </section>
      )}
    </>
  );
}

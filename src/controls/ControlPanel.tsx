import { useState } from 'react';
import type {
  AgeGradientStop,
  ShadingMode,
} from '../constants/visualPresets';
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
  setBackgroundColor: (backgroundColor: string) => void;
  setMonoColor: (monoColor: string) => void;
  setShadingMode: (shadingMode: ShadingMode) => void;
  setAgeLoop: (ageLoop: boolean) => void;
  setAgeLength: (ageLength: number) => void;
  updateAgeGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  addAgeGradientStop: () => void;
  removeAgeGradientStop: (index: number) => void;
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
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const actions: ControlPanelActions = {
    addAgeGradientStop: useInstrumentStore((state) => state.addAgeGradientStop),
    randomize: useInstrumentStore((state) => state.randomize),
    removeAgeGradientStop: useInstrumentStore((state) => state.removeAgeGradientStop),
    selectRulePreset: useInstrumentStore((state) => state.selectRulePreset),
    setAgeLoop: useInstrumentStore((state) => state.setAgeLoop),
    setAgeLength: useInstrumentStore((state) => state.setAgeLength),
    setBackgroundColor: useInstrumentStore((state) => state.setBackgroundColor),
    setCellSize: useInstrumentStore((state) => state.setCellSize),
    setMonoColor: useInstrumentStore((state) => state.setMonoColor),
    setShadingMode: useInstrumentStore((state) => state.setShadingMode),
    setSpeed: useInstrumentStore((state) => state.setSpeed),
    setWrapGrid: useInstrumentStore((state) => state.setWrapGrid),
    toggleBirthCount: useInstrumentStore((state) => state.toggleBirthCount),
    togglePlaying: useInstrumentStore((state) => state.togglePlaying),
    toggleSurvivalCount: useInstrumentStore((state) => state.toggleSurvivalCount),
    updateAgeGradientStop: useInstrumentStore((state) => state.updateAgeGradientStop),
  };
  const state = {
    ageGradientStops,
    ageLength,
    ageLoop,
    backgroundColor,
    cellSize,
    gridMetrics,
    isPlaying,
    monoColor,
    rule,
    shadingMode,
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

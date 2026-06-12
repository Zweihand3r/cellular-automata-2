import { formatRule, matchesRule } from '../../simulation/rules/lifeLikeRule';
import { RULE_PRESETS } from '../../constants/rulePresets';
import type { GridMetrics } from '../../simulation/engine/AutomataEngine';
import type { LifeLikeRule } from '../../simulation/rules/lifeLikeRule';
import type { ControlPanelActions } from '../ControlPanel';
import { GridSection } from '../sections/GridSection';
import { RuleSection } from '../sections/RuleSection';
import { TransportSection } from '../sections/TransportSection';
import './HomeScreen.css';

export type HomeScreenProps = {
  state: {
    isPlaying: boolean;
    speed: number;
    cellSize: number;
    wrapGrid: boolean;
    rule: LifeLikeRule;
    gridMetrics: GridMetrics;
  };
  actions: ControlPanelActions;
  onClose: () => void;
  onRulePresetsOpen: () => void;
};

export function HomeScreen({ state, actions, onClose, onRulePresetsOpen }: HomeScreenProps) {
  const matchingPreset = RULE_PRESETS.find((preset) => matchesRule(state.rule, preset));
  const ruleName = matchingPreset?.name ?? state.rule.name;
  const ruleLabel = `${ruleName} ${formatRule(state.rule)}`;

  return (
    <>
      <div className="control-panel-title">
        <span>Living Canvas</span>
        <span className="control-panel-meta">{ruleLabel}</span>
      </div>

      <button type="button" className="panel-close" aria-label="Close controls" onClick={onClose} />

      <TransportSection
        isPlaying={state.isPlaying}
        onPlayToggle={actions.togglePlaying}
        onRandomize={actions.randomize}
        onSpeedChange={actions.setSpeed}
        speed={state.speed}
      />

      <GridSection
        cellSize={state.cellSize}
        gridMetrics={state.gridMetrics}
        onCellSizeChange={actions.setCellSize}
        onWrapGridChange={actions.setWrapGrid}
        wrapGrid={state.wrapGrid}
      />

      <RuleSection
        onRulePresetsOpen={onRulePresetsOpen}
        onToggleBirthCount={actions.toggleBirthCount}
        onToggleSurvivalCount={actions.toggleSurvivalCount}
        ruleLabel={ruleLabel}
        rule={state.rule}
      />
    </>
  );
}

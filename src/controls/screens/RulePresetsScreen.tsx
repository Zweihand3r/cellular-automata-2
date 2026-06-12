import { RULE_PRESETS } from '../../constants/rulePresets';
import {
  formatRule,
  matchesRule,
  type LifeLikeRule,
} from '../../simulation/rules/lifeLikeRule';
import './RulePresetsScreen.css';

export type RulePresetsScreenProps = {
  currentRule: LifeLikeRule;
  onBack: () => void;
  onClose: () => void;
  onPresetSelect: (rule: LifeLikeRule) => void;
};

export function RulePresetsScreen({
  currentRule,
  onBack,
  onClose,
  onPresetSelect,
}: RulePresetsScreenProps) {
  return (
    <>
      <div className="control-panel-title preset-title">
        <button type="button" className="panel-back" onClick={onBack}>
          Back
        </button>
        <span>Rule Presets</span>
      </div>

      <button type="button" className="panel-close" aria-label="Close controls" onClick={onClose} />

      <div className="preset-list">
        {RULE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`preset-item ${matchesRule(currentRule, preset) ? 'is-active' : ''}`}
            onClick={() => onPresetSelect(preset)}
          >
            <span>{preset.name}</span>
            <span>{formatRule(preset)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

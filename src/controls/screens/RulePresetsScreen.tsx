import { RULE_PRESETS } from '../../constants/rulePresets';
import {
  formatRule,
  matchesRule,
} from '../../simulation/rules/lifeLikeRule';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import './RulePresetsScreen.css';

export type RulePresetsScreenProps = {
  onBack: () => void;
};

export function RulePresetsScreen({
  onBack,
}: RulePresetsScreenProps) {
  const currentRule = useInstrumentStore((state) => state.rule);
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);

  const selectPreset = (rule: typeof RULE_PRESETS[number]) => {
    selectRulePreset(rule);
    onBack();
  };

  return (
    <>
      <div className="control-panel-title preset-title">
        <span>Rule Presets</span>
      </div>

      <div className="preset-list">
        {RULE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`preset-item ${matchesRule(currentRule, preset) ? 'is-active' : ''}`}
            onClick={() => selectPreset(preset)}
          >
            <span>{preset.name}</span>
            <span>{formatRule(preset)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

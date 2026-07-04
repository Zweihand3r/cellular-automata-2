import { MOORE8_RULE_PRESETS } from '../../constants/rulePresets';
import {
  formatRule,
  matchesRule,
} from '../../simulation/rules/moore8Rule';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { RuleCountControls } from '../components/RuleCountControls';
import { ScreenBackButton } from '../components/ScreenBackButton';
import './RulePresetsScreen.css';

type RulePresetsScreenProps = {
  onBack: () => void;
};

export function RulePresetsScreen({ onBack }: RulePresetsScreenProps) {
  const currentRule = useInstrumentStore((state) => state.rule);
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);

  const selectPreset = (rule: typeof MOORE8_RULE_PRESETS[number]) => {
    selectRulePreset(rule);
  };

  return (
    <div className="panel-screen rule-presets-screen">
      <div className="panel-screen-header rule-presets-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title preset-title">
            <span>Rule Presets</span>
          </div>
        </div>

        <div className="preset-rule-editor" aria-label="Custom rule editor">
          <RuleCountControls />
        </div>
      </div>

      <div className="panel-screen-content preset-list">
        {MOORE8_RULE_PRESETS.map((preset) => (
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
    </div>
  );
}

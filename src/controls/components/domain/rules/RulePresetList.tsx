import { MOORE8_RULE_PRESETS } from '../../../../constants/rulePresets';
import { formatRule, matchesRule } from '../../../../simulation/rules/moore8Rule';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import './RulePresetList.css';

export function RulePresetList() {
  const currentRule = useInstrumentStore((state) => state.rule);
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);

  return (
    <div
      aria-label="Rule presets"
      className="preset-list"
      role="group"
    >
      {MOORE8_RULE_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          className={`preset-item ${matchesRule(currentRule, preset) ? 'is-active' : ''}`}
          onClick={() => selectRulePreset(preset)}
        >
          <span>{preset.name}</span>
          <span>{formatRule(preset)}</span>
        </button>
      ))}
    </div>
  );
}

import { MOORE8_RULE_PRESETS } from '../../constants/rulePresets';
import { matchesRule } from '../../simulation/rules/moore8Rule';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Select } from './Select';
import './RulePresetSelect.css';

const RULE_PRESET_OPTIONS = MOORE8_RULE_PRESETS.map((preset) => ({
  label: preset.name,
  value: preset.id,
}));

export type RulePresetSelectProps = {
  ruleName: string;
};

export function RulePresetSelect({ ruleName }: RulePresetSelectProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);
  const matchingPreset = MOORE8_RULE_PRESETS.find((preset) =>
    matchesRule(rule, preset),
  );

  return (
    <Select
      ariaLabel="Rule preset"
      className="rule-preset-select"
      options={RULE_PRESET_OPTIONS}
      triggerLabel={ruleName}
      value={matchingPreset?.id ?? rule.id}
      onChange={(presetId) => {
        const preset = MOORE8_RULE_PRESETS.find(
          (candidate) => candidate.id === presetId,
        );

        if (preset) {
          selectRulePreset(preset);
        }
      }}
    />
  );
}

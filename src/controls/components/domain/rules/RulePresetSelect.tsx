import { MOORE8_RULE_PRESETS } from '../../../../constants/rulePresets';
import { matchesRule } from '../../../../simulation/rules/moore8Rule';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { SummarySelect } from '../../ui/SummarySelect';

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
    <SummarySelect
      ariaLabel="Rule preset"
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

import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { SummarySelect } from '../../ui/SummarySelect';
import {
  CUSTOM_RULE_PRESET_VALUE,
  findMatchingRulePreset,
  getRulePreset,
  RULE_PRESET_OPTIONS,
} from './ruleControlOptions';

export type RulePresetSelectProps = {
  ruleName: string;
};

export function RulePresetSelect({ ruleName }: RulePresetSelectProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);
  const matchingPreset = findMatchingRulePreset(rule);

  return (
    <SummarySelect
      ariaLabel="Rule preset"
      options={RULE_PRESET_OPTIONS}
      triggerLabel={ruleName}
      value={matchingPreset?.id ?? CUSTOM_RULE_PRESET_VALUE}
      onChange={(presetId) => {
        const preset = getRulePreset(presetId);

        if (preset) {
          selectRulePreset(preset);
        }
      }}
    />
  );
}

import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { SummarySelect } from '../../ui/SummarySelect';
import {
  CUSTOM_RULE_PRESET_VALUE,
  createInstrumentRulePreset,
  findMatchingRulePreset,
  getRulePreset,
  getRulePresetOptions,
} from './ruleControlOptions';

export function RulePresetSelect() {
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhood = useInstrumentStore(
    (state) => state.ruleNeighborhood,
  );
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);
  const matchingPreset = findMatchingRulePreset(rule, ruleNeighborhood);

  return (
    <SummarySelect
      ariaLabel="Rule preset"
      options={getRulePresetOptions(ruleNeighborhood)}
      triggerLabel={matchingPreset?.name ?? 'Custom'}
      value={matchingPreset?.id ?? CUSTOM_RULE_PRESET_VALUE}
      onChange={(presetId) => {
        const preset = getRulePreset(ruleNeighborhood, presetId);

        if (preset) {
          selectRulePreset(createInstrumentRulePreset(preset));
        }
      }}
    />
  );
}

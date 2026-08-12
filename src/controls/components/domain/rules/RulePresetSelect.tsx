import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { getRuleNeighborhoodId } from '../../../../simulation/rules/ruleNeighborhood';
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
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);
  const ruleNeighborhood = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const matchingPreset = findMatchingRulePreset(rule, ruleNeighborhood);
  const isCustomNeighborhood = ruleNeighborhood === 'custom';

  return (
    <SummarySelect
      ariaLabel="Rule preset"
      disabled={isCustomNeighborhood}
      options={getRulePresetOptions(ruleNeighborhood)}
      triggerLabel={isCustomNeighborhood
        ? 'No presets'
        : matchingPreset?.name ?? 'Custom'}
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

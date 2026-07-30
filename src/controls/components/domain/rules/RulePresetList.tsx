import { MOORE8_RULE_PRESETS } from '../../../../constants/rulePresets';
import { matchesRule } from '../../../../simulation/rules/moore8Rule';
import { getRuleNeighborhood } from '../../../../simulation/rules/ruleNeighborhood';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { RulePresetListView } from './RulePresetListView';

const moore8Neighborhood = getRuleNeighborhood('moore8');

export function RulePresetList() {
  const currentRule = useInstrumentStore((state) => state.rule);
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);

  return (
    <RulePresetListView
      ariaLabel="Rule presets"
      items={MOORE8_RULE_PRESETS.map((preset) => {
        const notation = formatRuleNotation(preset, {
          maxNeighborCount: moore8Neighborhood.maxNeighborCount,
        });

        return {
          id: preset.id,
          isActive: matchesRule(currentRule, preset),
          name: preset.name,
          notation,
          onSelect: () => selectRulePreset(preset),
        };
      })}
    />
  );
}

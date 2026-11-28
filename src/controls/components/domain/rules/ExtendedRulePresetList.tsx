import { EXTENDED_RULE_PRESET_GROUPS } from '../../../../constants/extendedRulePresets';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';
import { hasFlashingZeroNeighborBirth } from '../../../../simulation/rules/ruleSafety';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { ControlOverrideNote } from '../../layout/ControlOverrideNote';
import { ZERO_NEIGHBOR_BIRTH_CAUTION } from './ruleCautions';
import { RulePresetGroups } from './RulePresetGroups';
import './ExtendedRulePresetList.css';

export function ExtendedRulePresetList() {
  const applyCustomRuleConfiguration = useInstrumentStore(
    (state) => state.applyCustomRuleConfiguration,
  );
  const groups = EXTENDED_RULE_PRESET_GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    items: group.presets.map((preset) => ({
      cautionMessage: hasFlashingZeroNeighborBirth(
        preset,
        group.neighborhoodOffsets.length,
      )
        ? ZERO_NEIGHBOR_BIRTH_CAUTION.message
        : undefined,
      id: preset.id,
      isActive: false,
      name: preset.name,
      notation: formatRuleNotation(preset, {
        maxNeighborCount: group.neighborhoodOffsets.length,
      }),
      onSelect: () => applyCustomRuleConfiguration({
        birth: preset.birth,
        neighborhoodOffsets: group.neighborhoodOffsets,
        stateCount: preset.stateCount,
        survival: preset.survival,
      }),
      subtitle: preset.subtitle,
    })),
  }));

  return (
    <div className="extended-rule-preset-browser">
      <ControlOverrideNote>
        Applies the complete rule and neighborhood mask. These actions are not
        retained as preset selections.
      </ControlOverrideNote>

      <RulePresetGroups groups={groups} />
    </div>
  );
}

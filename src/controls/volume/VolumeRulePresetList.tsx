import type {
  VolumeRulePreset,
} from '../../constants/volumeRulePresets';
import { getVolumeNeighborhood } from '../../constants/volumeDefaults';
import { formatRuleNotation } from '../../simulation/rules/ruleNotation';
import { hasFlashingZeroNeighborBirth } from '../../simulation/rules/ruleSafety';
import { matchesVolumeRule } from '../../simulation/volume/rules/volumeRule';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { ZERO_NEIGHBOR_BIRTH_CAUTION } from '../components/domain/rules/ruleCautions';
import { RulePresetListView } from '../components/domain/rules/RulePresetListView';

export function VolumeRulePresetList({
  ariaLabel,
  presets,
}: {
  ariaLabel: string;
  presets: readonly VolumeRulePreset[];
}) {
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const selectRulePreset = useVolumeInstrumentStore(
    (state) => state.selectRulePreset,
  );
  const stateCount = useVolumeInstrumentStore((state) => state.stateCount);
  const survival = useVolumeInstrumentStore((state) => state.survival);

  return (
    <RulePresetListView
      ariaLabel={ariaLabel}
      items={presets.map((preset) => {
        const neighborhood = getVolumeNeighborhood(preset.neighborhoodId);
        const notation = formatRuleNotation(preset, {
          maxNeighborCount: neighborhood.maxNeighborCount,
        });
        const isActive = neighborhoodId === preset.neighborhoodId
          && matchesVolumeRule(
            { birth, stateCount, survival },
            preset,
          );

        return {
          cautionMessage: hasFlashingZeroNeighborBirth(
            preset,
            neighborhood.maxNeighborCount,
          )
            ? ZERO_NEIGHBOR_BIRTH_CAUTION.message
            : undefined,
          id: preset.id,
          isActive,
          name: preset.name,
          notation,
          onSelect: () => selectRulePreset(preset),
        };
      })}
    />
  );
}

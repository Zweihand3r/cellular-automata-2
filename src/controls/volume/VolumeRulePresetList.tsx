import type {
  VolumeRulePreset,
} from '../../constants/volumeRulePresets';
import { getVolumeNeighborhood } from '../../constants/volumeDefaults';
import { formatRuleNotation } from '../../simulation/rules/ruleNotation';
import { matchesVolumeRule } from '../../simulation/volume/rules/volumeRule';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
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

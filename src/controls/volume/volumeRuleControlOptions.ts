import {
  getVolumeRulePresets,
} from '../../constants/volumeRulePresets';
import {
  getVolumeMaxNeighborCount,
  VOLUME_NEIGHBORHOOD_OPTIONS,
} from '../../constants/volumeDefaults';
import { formatRuleNotation } from '../../simulation/rules/ruleNotation';
import type {
  VolumeNeighborhoodId,
} from '../../state/volume/volumeTypes';

export const CUSTOM_VOLUME_RULE_PRESET_VALUE = 'custom';

export const VOLUME_NEIGHBORHOOD_SHORT_LABELS = Object.fromEntries(
  VOLUME_NEIGHBORHOOD_OPTIONS.map((neighborhood) => [
    neighborhood.value,
    neighborhood.notationLabel,
  ]),
) as Record<VolumeNeighborhoodId, string>;

export function getVolumeRulePresetOptions(
  neighborhoodId: VolumeNeighborhoodId,
) {
  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);

  return getVolumeRulePresets(neighborhoodId).map((preset) => ({
    // Lets a search find presets by B/S/C notation as well as name.
    keywords: formatRuleNotation(preset, { maxNeighborCount }),
    label: preset.name,
    value: preset.id,
  }));
}

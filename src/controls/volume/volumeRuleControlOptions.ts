import {
  getVolumeRulePresets,
} from '../../constants/volumeRulePresets';
import {
  VOLUME_NEIGHBORHOOD_OPTIONS,
} from '../../constants/volumeDefaults';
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
  return [
    ...getVolumeRulePresets(neighborhoodId).map((preset) => ({
      label: preset.name,
      value: preset.id,
    })),
    {
      disabled: true,
      label: 'Custom',
      value: CUSTOM_VOLUME_RULE_PRESET_VALUE,
    },
  ];
}

import {
  findMatchingVolumeRulePreset,
  getVolumeRulePresets,
} from '../../constants/volumeRulePresets';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { SummarySelect } from '../components/ui/select/SummarySelect';
import {
  CUSTOM_VOLUME_RULE_PRESET_VALUE,
  getVolumeRulePresetOptions,
} from './volumeRuleControlOptions';

export function VolumeRulePresetSelect() {
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const selectRulePreset = useVolumeInstrumentStore(
    (state) => state.selectRulePreset,
  );
  const stateCount = useVolumeInstrumentStore((state) => state.stateCount);
  const survival = useVolumeInstrumentStore((state) => state.survival);
  const presets = getVolumeRulePresets(neighborhoodId);
  const matchingPreset = findMatchingVolumeRulePreset(
    neighborhoodId,
    birth,
    stateCount,
    survival,
  );
  const options = getVolumeRulePresetOptions(neighborhoodId);

  return (
    <SummarySelect
      ariaLabel="Volume rule preset"
      searchLabel="Search rule presets"
      searchPlaceholder="Name or B/S/C"
      options={options}
      triggerLabel={matchingPreset?.name ?? 'Custom'}
      value={matchingPreset?.id ?? CUSTOM_VOLUME_RULE_PRESET_VALUE}
      onChange={(presetId) => {
        const preset = presets.find((candidate) => candidate.id === presetId);

        if (preset) {
          selectRulePreset(preset);
        }
      }}
    />
  );
}

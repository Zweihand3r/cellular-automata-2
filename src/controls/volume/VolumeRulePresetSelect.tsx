import {
  findMatchingVolumeRulePreset,
  getVolumeRulePresets,
} from '../../constants/volumeRulePresets';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { SummarySelect } from '../components/ui/SummarySelect';

const CUSTOM_RULE_VALUE = 'custom';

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
  const options = [
    ...presets.map((preset) => ({
      label: preset.name,
      value: preset.id,
    })),
    {
      disabled: true,
      label: 'Custom',
      value: CUSTOM_RULE_VALUE,
    },
  ];

  return (
    <SummarySelect
      ariaLabel="Volume rule preset"
      options={options}
      triggerLabel={matchingPreset?.name ?? 'Custom'}
      value={matchingPreset?.id ?? CUSTOM_RULE_VALUE}
      onChange={(presetId) => {
        const preset = presets.find((candidate) => candidate.id === presetId);

        if (preset) {
          selectRulePreset(preset);
        }
      }}
    />
  );
}

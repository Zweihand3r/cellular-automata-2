import type {
  VolumeRulePreset,
} from '../../constants/volumeRulePresets';
import {
  formatVolumeRule,
  matchesVolumeRuleCounts,
} from '../../simulation/volume/rules/volumeRule';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import '../components/domain/rules/RulePresetList.css';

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
  const survival = useVolumeInstrumentStore((state) => state.survival);

  return (
    <div
      aria-label={ariaLabel}
      className="preset-list"
      role="group"
    >
      {presets.map((preset) => {
        const isActive = neighborhoodId === preset.neighborhoodId
          && matchesVolumeRuleCounts(
            birth,
            survival,
            preset.birth,
            preset.survival,
          );

        return (
          <button
            key={preset.id}
            type="button"
            className={`preset-item ${isActive ? 'is-active' : ''}`}
            onClick={() => selectRulePreset(preset)}
          >
            <span>{preset.name}</span>
            <span>{formatVolumeRule(preset.birth, preset.survival)}</span>
          </button>
        );
      })}
    </div>
  );
}

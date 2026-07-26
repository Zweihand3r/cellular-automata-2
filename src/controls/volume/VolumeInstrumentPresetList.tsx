import {
  VOLUME_INSTRUMENT_PRESETS,
} from '../../constants/volumeInstrumentPresets';
import {
  getVolumeSeedPattern,
} from '../../simulation/volume/seeding/volumeSeedPatterns';
import {
  useVolumeInstrumentStore,
} from '../../state/useVolumeInstrumentStore';
import './VolumeInstrumentPresetList.css';

export function VolumeInstrumentPresetList() {
  const selectInstrumentPreset = useVolumeInstrumentStore(
    (state) => state.selectInstrumentPreset,
  );

  return (
    <div
      aria-label="Volume instrument presets"
      className="volume-instrument-preset-list"
      role="group"
    >
      {VOLUME_INSTRUMENT_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          className="volume-instrument-preset-item"
          onClick={() => selectInstrumentPreset(preset)}
        >
          <span className="volume-instrument-preset-name">
            {preset.name}
          </span>
          <span className="volume-instrument-preset-meta">
            {preset.cubicResolution}³ · {
              preset.neighborhoodId === 'moore-26'
                ? 'Moore 26'
                : 'VN 6'
            } · {getVolumeSeedPattern(preset.seedPatternId).name}
          </span>
          <span className="volume-instrument-preset-description">
            {preset.description}
          </span>
        </button>
      ))}
    </div>
  );
}

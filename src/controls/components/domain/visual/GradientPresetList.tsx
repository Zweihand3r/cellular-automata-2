import {
  AGE_GRADIENT_PRESETS,
  DECAY_GRADIENT_PRESETS,
  type AgeGradientPreset,
  type AgeGradientStop,
  type DecayGradientPreset,
} from '../../../../constants/visualPresets';
import {
  REFRACTORY_GRADIENT_PRESETS,
  type RefractoryGradientPreset,
} from '../../../../constants/volumeVisualPresets';
import './GradientPresetList.css';

export function AgeGradientPresetList({
  onSelectPreset,
}: {
  onSelectPreset: (preset: AgeGradientPreset) => void;
}) {
  return (
    <GradientPresetList
      ariaLabel="Age gradient presets"
      presets={AGE_GRADIENT_PRESETS}
      getBackgroundColors={(preset) => [preset.backgroundColor]}
      getMeta={(preset) => (
        `${preset.ageLength} steps / ${preset.ageLoop ? 'loop' : 'hold'}`
      )}
      onSelectPreset={onSelectPreset}
    />
  );
}

export function DecayGradientPresetList({
  onSelectPreset,
}: {
  onSelectPreset: (preset: DecayGradientPreset) => void;
}) {
  return (
    <GradientPresetList
      ariaLabel="Decay gradient presets"
      presets={DECAY_GRADIENT_PRESETS}
      getBackgroundColors={(preset) => [
        preset.backgroundColor,
        preset.aliveColor,
      ]}
      getMeta={(preset) => (
        `${preset.decayLength} steps / ${preset.decayLoop ? 'loop' : 'hold'}`
      )}
      onSelectPreset={onSelectPreset}
    />
  );
}

export function RefractoryGradientPresetList({
  onSelectPreset,
}: {
  onSelectPreset: (preset: RefractoryGradientPreset) => void;
}) {
  return (
    <GradientPresetList
      ariaLabel="Refractory gradient presets"
      presets={REFRACTORY_GRADIENT_PRESETS}
      getBackgroundColors={(preset) => [
        preset.backgroundColor,
        preset.aliveColor,
      ]}
      getMeta={(preset) => `${preset.stops.length} stops`}
      onSelectPreset={onSelectPreset}
    />
  );
}

function GradientPresetList<TPreset extends {
  id: string;
  name: string;
  stops: AgeGradientStop[];
}>({
  ariaLabel,
  getBackgroundColors,
  getMeta,
  onSelectPreset,
  presets,
}: {
  ariaLabel: string;
  getBackgroundColors: (preset: TPreset) => string[];
  getMeta: (preset: TPreset) => string;
  onSelectPreset: (preset: TPreset) => void;
  presets: readonly TPreset[];
}) {
  return (
    <div
      aria-label={ariaLabel}
      className="gradient-preset-list"
      role="group"
    >
      {presets.map((preset) => (
        <button
          key={preset.id}
          type="button"
          className="gradient-preset-item"
          onClick={() => onSelectPreset(preset)}
        >
          <span className="gradient-preset-main">
            <span>{preset.name}</span>
            <span>
              {getBackgroundColors(preset).map((color, index) => (
                <span
                  key={`${preset.id}-background-${index}`}
                  className="gradient-preset-swatch"
                  aria-hidden="true"
                  style={{ backgroundColor: color }}
                />
              ))}
              {getMeta(preset)}
            </span>
          </span>
          <span
            className="gradient-preset-strip"
            style={{ background: createGradientPreview(preset.stops) }}
          />
        </button>
      ))}
    </div>
  );
}

function createGradientPreview(stops: AgeGradientStop[]) {
  const gradientStops = stops
    .slice()
    .sort((left, right) => left.position - right.position)
    .map((stop) => `${stop.color} ${stop.position}%`)
    .join(', ');

  return `linear-gradient(90deg, ${gradientStops})`;
}

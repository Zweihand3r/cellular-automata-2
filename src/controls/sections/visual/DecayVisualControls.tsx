import { Shuffle } from 'lucide-react';
import {
  GRADIENT_TIMING_PRESETS,
  MAX_AGE_GRADIENT_STOPS,
  MAX_PHASE_LENGTH_STEPS,
  matchGradientTimingPreset,
  type GradientTimingPresetId,
} from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { IconCheckbox } from '../../components/IconCheckbox';

export type DecayVisualControlsProps = {
  onCustomizeOpen?: () => void;
  variant?: 'compact' | 'editor';
};

export function DecayVisualControls({
  onCustomizeOpen,
  variant = 'editor',
}: DecayVisualControlsProps) {
  const decayGradientStops = useInstrumentStore((state) => state.decayGradientStops);
  const decayLength = useInstrumentStore((state) => state.decayLength);
  const decayLoop = useInstrumentStore((state) => state.decayLoop);
  const applyDecayGradientTimingPreset = useInstrumentStore(
    (state) => state.applyDecayGradientTimingPreset,
  );
  const addDecayGradientStop = useInstrumentStore((state) => state.addDecayGradientStop);
  const removeDecayGradientStop = useInstrumentStore((state) => state.removeDecayGradientStop);
  const randomizeDecayGradientStopColors = useInstrumentStore(
    (state) => state.randomizeDecayGradientStopColors,
  );
  const setDecayLength = useInstrumentStore((state) => state.setDecayLength);
  const setDecayLoop = useInstrumentStore((state) => state.setDecayLoop);
  const updateDecayGradientStop = useInstrumentStore((state) => state.updateDecayGradientStop);
  const canAddStop = decayGradientStops.length < MAX_AGE_GRADIENT_STOPS;
  const canRemoveStop = decayGradientStops.length > 2;
  const activeTimingPreset = matchGradientTimingPreset(decayGradientStops) ?? 'custom';

  if (variant === 'compact') {
    return (
      <div className="age-preset-compact">
        <div className="age-preset-entry">
          <div className="age-preset-summary">
            <div>
              <span>Decay gradient</span>
              <span>
                {decayLength} steps / {decayLoop ? 'loop' : 'hold'} /{' '}
                {decayGradientStops.length} stops
              </span>
            </div>
            <button
              type="button"
              className="secondary-action"
              onClick={onCustomizeOpen}
            >
              Customize
            </button>
          </div>
        </div>
        <GradientPreview stops={decayGradientStops} />
      </div>
    );
  }

  return (
    <>
      <IconCheckbox
        checked={decayLoop}
        label="Loop decay"
        onChange={setDecayLoop}
      />

      <label className="control-row">
        <span>Decay length</span>
        <input
          className="visual-number-input"
          max={MAX_PHASE_LENGTH_STEPS}
          min="1"
          type="number"
          value={decayLength}
          onChange={(event) => setDecayLength(Number(event.currentTarget.value))}
        />
        <output>steps</output>
      </label>

      <div className="gradient-editor">
        <div className="gradient-editor-header">
          <span>Decay stops</span>
          <div className="gradient-editor-actions">
            <button
              type="button"
              className="secondary-action icon-label-action"
              aria-label="Randomize decay stop colors"
              onClick={randomizeDecayGradientStopColors}
            >
              <Shuffle size={16} strokeWidth={2.25} />
              Colors
            </button>
            <button
              type="button"
              className="secondary-action"
              disabled={!canAddStop}
              onClick={addDecayGradientStop}
            >
              Add
            </button>
          </div>
        </div>

        {decayGradientStops.map((stop, index) => (
          <div className="gradient-stop-row" key={`decay-stop-${index}`}>
            <input
              aria-label={`Decay stop ${index + 1} color`}
              type="color"
              value={stop.color}
              onChange={(event) =>
                updateDecayGradientStop(index, { color: event.currentTarget.value })
              }
            />
            <label>
              <span>Pos %</span>
              <input
                className="visual-number-input"
                max="100"
                min="0"
                type="number"
                value={stop.position}
                onChange={(event) =>
                  updateDecayGradientStop(index, {
                    position: Number(event.currentTarget.value),
                  })
                }
              />
            </label>
            <button
              type="button"
              className="secondary-action remove-stop"
              disabled={!canRemoveStop}
              onClick={() => removeDecayGradientStop(index)}
            >
              Remove
            </button>
          </div>
        ))}

        <label className="select-row">
          <span>Timing</span>
          <select
            className="visual-select"
            value={activeTimingPreset}
            onChange={(event) => {
              if (event.currentTarget.value !== 'custom') {
                applyDecayGradientTimingPreset(
                  event.currentTarget.value as GradientTimingPresetId,
                );
              }
            }}
          >
            <option value="custom">Custom</option>
            {GRADIENT_TIMING_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>

        <GradientPreview stops={decayGradientStops} />
      </div>
    </>
  );
}

type GradientPreviewProps = {
  stops: Array<{ color: string; position: number }>;
};

function GradientPreview({ stops }: GradientPreviewProps) {
  return (
    <div className="gradient-preview">
      <span>Preview</span>
      <span
        aria-hidden="true"
        style={{ background: createGradientPreview(stops) }}
      />
    </div>
  );
}

function createGradientPreview(stops: Array<{ color: string; position: number }>) {
  const gradientStops = stops
    .slice()
    .sort((left, right) => left.position - right.position)
    .map((stop) => `${stop.color} ${stop.position}%`)
    .join(', ');

  return `linear-gradient(90deg, ${gradientStops})`;
}

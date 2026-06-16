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

export type AgeVisualControlsProps = {
  onCustomizeOpen?: () => void;
  variant?: 'compact' | 'editor';
};

export function AgeVisualControls({
  onCustomizeOpen,
  variant = 'editor',
}: AgeVisualControlsProps) {
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const addAgeGradientStop = useInstrumentStore((state) => state.addAgeGradientStop);
  const applyAgeGradientTimingPreset = useInstrumentStore(
    (state) => state.applyAgeGradientTimingPreset,
  );
  const removeAgeGradientStop = useInstrumentStore((state) => state.removeAgeGradientStop);
  const randomizeAgeGradientStopColors = useInstrumentStore(
    (state) => state.randomizeAgeGradientStopColors,
  );
  const setAgeLength = useInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const updateAgeGradientStop = useInstrumentStore((state) => state.updateAgeGradientStop);
  const canAddStop = ageGradientStops.length < MAX_AGE_GRADIENT_STOPS;
  const canRemoveStop = ageGradientStops.length > 2;
  const activeTimingPreset = matchGradientTimingPreset(ageGradientStops) ?? 'custom';

  if (variant === 'compact') {
    return (
      <div className="age-preset-compact">
        <div className="age-preset-entry">
          <div className="age-preset-summary">
            <div>
              <span>Age gradient</span>
              <span>
                {ageLength} steps / {ageLoop ? 'loop' : 'hold'} / {ageGradientStops.length}{' '}
                stops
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
        <GradientPreview stops={ageGradientStops} />
      </div>
    );
  }

  return (
    <>
      <IconCheckbox
        checked={ageLoop}
        label="Loop age"
        onChange={setAgeLoop}
      />

      <label className="control-row">
        <span>Age length</span>
        <input
          className="visual-number-input"
          max={MAX_PHASE_LENGTH_STEPS}
          min="1"
          type="number"
          value={ageLength}
          onChange={(event) => setAgeLength(Number(event.currentTarget.value))}
        />
        <output>steps</output>
      </label>

      <div className="gradient-editor">
        <div className="gradient-editor-header">
          <span>Age stops</span>
          <div className="gradient-editor-actions">
            <button
              type="button"
              className="secondary-action icon-label-action"
              aria-label="Randomize age stop colors"
              onClick={randomizeAgeGradientStopColors}
            >
              <Shuffle size={16} strokeWidth={2.25} />
              Colors
            </button>
            <button
              type="button"
              className="secondary-action"
              disabled={!canAddStop}
              onClick={addAgeGradientStop}
            >
              Add
            </button>
          </div>
        </div>

        {ageGradientStops.map((stop, index) => (
          <div className="gradient-stop-row" key={`age-stop-${index}`}>
            <input
              aria-label={`Age stop ${index + 1} color`}
              type="color"
              value={stop.color}
              onChange={(event) =>
                updateAgeGradientStop(index, { color: event.currentTarget.value })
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
                  updateAgeGradientStop(index, {
                    position: Number(event.currentTarget.value),
                  })
                }
              />
            </label>
            <button
              type="button"
              className="secondary-action remove-stop"
              disabled={!canRemoveStop}
              onClick={() => removeAgeGradientStop(index)}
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
                applyAgeGradientTimingPreset(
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

        <GradientPreview stops={ageGradientStops} />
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

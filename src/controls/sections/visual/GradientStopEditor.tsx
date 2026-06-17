import { Shuffle } from 'lucide-react';
import {
  GRADIENT_TIMING_PRESETS,
  MAX_AGE_GRADIENT_STOPS,
  matchGradientTimingPreset,
  type AgeGradientStop,
  type GradientTimingPresetId,
} from '../../../constants/visualPresets';

export type GradientStopEditorProps = {
  colorRandomizeLabel: string;
  stops: AgeGradientStop[];
  title: string;
  addStop: () => void;
  applyTimingPreset: (timingPresetId: GradientTimingPresetId) => void;
  randomizeStopColors: () => void;
  removeStop: (index: number) => void;
  updateStop: (index: number, stop: Partial<AgeGradientStop>) => void;
};

export function GradientStopEditor({
  addStop,
  applyTimingPreset,
  colorRandomizeLabel,
  randomizeStopColors,
  removeStop,
  stops,
  title,
  updateStop,
}: GradientStopEditorProps) {
  const canAddStop = stops.length < MAX_AGE_GRADIENT_STOPS;
  const canRemoveStop = stops.length > 2;
  const activeTimingPreset = matchGradientTimingPreset(stops) ?? 'custom';

  return (
    <div className="gradient-editor">
      <div className="gradient-editor-header">
        <span>{title}</span>
        <div className="gradient-editor-actions">
          <button
            type="button"
            className="secondary-action icon-label-action"
            aria-label={colorRandomizeLabel}
            onClick={randomizeStopColors}
          >
            <Shuffle size={16} strokeWidth={2.25} />
            Colors
          </button>
          <button
            type="button"
            className="secondary-action"
            disabled={!canAddStop}
            onClick={addStop}
          >
            Add
          </button>
        </div>
      </div>

      {stops.map((stop, index) => (
        <div className="gradient-stop-row" key={`gradient-stop-${index}`}>
          <input
            aria-label={`${title} ${index + 1} color`}
            type="color"
            value={stop.color}
            onChange={(event) => updateStop(index, { color: event.currentTarget.value })}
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
                updateStop(index, {
                  position: Number(event.currentTarget.value),
                })
              }
            />
          </label>
          <button
            type="button"
            className="secondary-action remove-stop"
            disabled={!canRemoveStop}
            onClick={() => removeStop(index)}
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
              applyTimingPreset(event.currentTarget.value as GradientTimingPresetId);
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

      <GradientPreview stops={stops} />
    </div>
  );
}

export type GradientPreviewProps = {
  stops: Array<{ color: string; position: number }>;
};

export function GradientPreview({ stops }: GradientPreviewProps) {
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

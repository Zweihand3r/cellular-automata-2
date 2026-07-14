import { Shuffle } from 'lucide-react';
import {
  GRADIENT_TIMING_PRESETS,
  MAX_AGE_GRADIENT_STOPS,
  matchGradientTimingPreset,
  type AgeGradientStop,
  type GradientTimingPresetId,
} from '../../../constants/visualPresets';
import { Button } from '../../components/Button';
import { NumericInput } from '../../components/NumericInput';
import { Select } from '../../components/Select';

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
          <Button
            className="icon-label-action"
            aria-label={colorRandomizeLabel}
            icon={<Shuffle size={16} strokeWidth={2.25} />}
            onClick={randomizeStopColors}
          >
            Colors
          </Button>
          <Button
            disabled={!canAddStop}
            onClick={addStop}
          >
            Add
          </Button>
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
          <div className="gradient-stop-position-field">
            <span>Pos %</span>
            <NumericInput
              aria-label={`${title} ${index + 1} position`}
              max={100}
              min={0}
              value={stop.position}
              onChange={(position) =>
                updateStop(index, {
                  position,
                })
              }
            />
          </div>
          <Button
            className="remove-stop"
            disabled={!canRemoveStop}
            onClick={() => removeStop(index)}
          >
            Remove
          </Button>
        </div>
      ))}

      <div className="select-row">
        <span>Timing</span>
        <Select
          ariaLabel={`${title} timing`}
          value={activeTimingPreset}
          options={[
            { value: 'custom', label: 'Custom' },
            ...GRADIENT_TIMING_PRESETS.map((preset) => ({
              value: preset.id,
              label: preset.label,
            })),
          ]}
          onChange={(nextTimingPreset) => {
            if (nextTimingPreset !== 'custom') {
              applyTimingPreset(nextTimingPreset as GradientTimingPresetId);
            }
          }}
        />
      </div>

      <GradientPreview stops={stops} />
    </div>
  );
}

export type GradientPreviewProps = {
  showLabel?: boolean;
  stops: Array<{ color: string; position: number }>;
};

export function GradientPreview({ showLabel = true, stops }: GradientPreviewProps) {
  return (
    <div className="gradient-preview">
      {showLabel && <span>Preview</span>}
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

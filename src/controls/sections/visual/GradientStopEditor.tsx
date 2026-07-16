import { Shuffle, Trash2 } from 'lucide-react';
import {
  GRADIENT_TIMING_PRESETS,
  MAX_AGE_GRADIENT_STOPS,
  matchGradientTimingPreset,
  type AgeGradientStop,
  type GradientTimingPresetId,
} from '../../../constants/visualPresets';
import { Button } from '../../components/Button';
import { Select } from '../../components/Select';
import { Slider } from '../../components/Slider';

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
            className="gradient-stop-color"
            type="color"
            value={stop.color}
            onChange={(event) => updateStop(index, { color: event.currentTarget.value })}
          />
          <Slider
            aria-label={`${title} ${index + 1} position`}
            max={100}
            min={0}
            value={stop.position}
            onChange={(event) =>
              updateStop(index, {
                position: Number(event.currentTarget.value),
              })
            }
          />
          <output className="gradient-stop-value">{stop.position}%</output>
          <Button
            className="remove-stop"
            aria-label={`Remove ${title} stop ${index + 1}`}
            disabled={!canRemoveStop}
            icon={<Trash2 size={14} strokeWidth={2.25} />}
            onClick={() => removeStop(index)}
          />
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

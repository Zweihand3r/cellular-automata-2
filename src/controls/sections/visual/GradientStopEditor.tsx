import { Shuffle, Trash2 } from 'lucide-react';
import {
  GRADIENT_TIMING_PRESETS,
  MAX_AGE_GRADIENT_STOPS,
  type AgeGradientStop,
  type GradientTimingPresetId,
} from '../../../constants/visualPresets';
import { Button } from '../../components/ui/Button';
import { ColorPicker } from '../../components/ui/color-picker/ColorPicker';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';
import { Select } from '../../components/ui/select/Select';
import { Slider } from '../../components/ui/Slider';
import './GradientStopEditor.css';

export type GradientStopEditorProps = {
  colorRandomizeLabel?: string;
  gradientAriaLabel?: string;
  positionPresetLabel?: string;
  stops: AgeGradientStop[];
  title: string;
  addStop: () => void;
  applyTimingPreset: (timingPresetId: GradientTimingPresetId) => void;
  randomizeStopColors?: () => void;
  removeStop: (index: number) => void;
  updateStop: (index: number, stop: Partial<AgeGradientStop>) => void;
};

export function GradientStopEditor({
  addStop,
  applyTimingPreset,
  colorRandomizeLabel,
  gradientAriaLabel,
  positionPresetLabel = 'Timing',
  randomizeStopColors,
  removeStop,
  stops,
  title,
  updateStop,
}: GradientStopEditorProps) {
  const canAddStop = stops.length < MAX_AGE_GRADIENT_STOPS;
  const canRemoveStop = stops.length > 2;

  return (
    <div className="gradient-editor">
      <div className="gradient-editor-header">
        <span>{title}</span>
        <div className="gradient-editor-actions">
          {randomizeStopColors && colorRandomizeLabel && (
            <Button
              aria-label={colorRandomizeLabel}
              icon={<Shuffle size={16} strokeWidth={2.25} />}
              onClick={randomizeStopColors}
            >
              Colors
            </Button>
          )}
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
          <ColorPicker
            aria-label={gradientAriaLabel
              ? `${gradientAriaLabel} stop ${index + 1} color`
              : `${title} ${index + 1} color`}
            value={stop.color}
            onChange={(color) => updateStop(index, { color })}
          />
          <Slider
            aria-label={gradientAriaLabel
              ? `${gradientAriaLabel} stop ${index + 1} position`
              : `${title} ${index + 1} position`}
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
            aria-label={gradientAriaLabel
              ? `Remove ${gradientAriaLabel} stop ${index + 1}`
              : `Remove ${title} stop ${index + 1}`}
            disabled={!canRemoveStop}
            icon={<Trash2 size={14} strokeWidth={2.25} />}
            onClick={() => removeStop(index)}
          />
        </div>
      ))}

      <ControlFieldRow label={positionPresetLabel}>
        <Select
          ariaLabel={`${gradientAriaLabel ?? title} ${
            positionPresetLabel.toLowerCase()
          }`}
          value="custom"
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
      </ControlFieldRow>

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

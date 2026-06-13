import {
  MAX_AGE_GRADIENT_STOPS,
  type AgeGradientStop,
  type ShadingMode,
} from '../../constants/visualPresets';
import './VisualSection.css';

export type VisualSectionProps = {
  backgroundColor: string;
  monoColor: string;
  shadingMode: ShadingMode;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  onBackgroundColorChange: (backgroundColor: string) => void;
  onMonoColorChange: (monoColor: string) => void;
  onShadingModeChange: (shadingMode: ShadingMode) => void;
  onAgeLoopChange: (ageLoop: boolean) => void;
  onAgeLengthChange: (ageLength: number) => void;
  onUpdateAgeGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  onAddAgeGradientStop: () => void;
  onRemoveAgeGradientStop: (index: number) => void;
};

export function VisualSection({
  backgroundColor,
  monoColor,
  shadingMode,
  ageGradientStops,
  ageLength,
  ageLoop,
  onBackgroundColorChange,
  onMonoColorChange,
  onShadingModeChange,
  onAgeLoopChange,
  onAgeLengthChange,
  onUpdateAgeGradientStop,
  onAddAgeGradientStop,
  onRemoveAgeGradientStop,
}: VisualSectionProps) {
  const canAddStop = ageGradientStops.length < MAX_AGE_GRADIENT_STOPS;
  const canRemoveStop = ageGradientStops.length > 2;

  return (
    <div className="control-group visual-section">
      <h2>Visual</h2>

      <label className="color-row">
        <span>Background</span>
        <input
          type="color"
          value={backgroundColor}
          onChange={(event) => onBackgroundColorChange(event.currentTarget.value)}
        />
      </label>

      <label className="select-row">
        <span>Shading</span>
        <select
          value={shadingMode}
          onChange={(event) => onShadingModeChange(event.currentTarget.value as ShadingMode)}
        >
          <option value="mono">Mono</option>
          <option value="age">Age Based</option>
        </select>
      </label>

      {shadingMode === 'mono' ? (
        <label className="color-row">
          <span>Cell color</span>
          <input
            type="color"
            value={monoColor}
            onChange={(event) => onMonoColorChange(event.currentTarget.value)}
          />
        </label>
      ) : (
        <>
          <label className="toggle-row">
            <span>Loop age</span>
            <input
              type="checkbox"
              checked={ageLoop}
              onChange={(event) => onAgeLoopChange(event.currentTarget.checked)}
            />
          </label>

          <label className="control-row">
            <span>Age length</span>
            <input
              min="1"
              type="number"
              value={ageLength}
              onChange={(event) => onAgeLengthChange(Number(event.currentTarget.value))}
            />
            <output>steps</output>
          </label>

          <div className="gradient-editor">
            <div className="gradient-editor-header">
              <span>Age stops</span>
              <button
                type="button"
                className="secondary-action"
                disabled={!canAddStop}
                onClick={onAddAgeGradientStop}
              >
                Add
              </button>
            </div>

            {ageGradientStops.map((stop, index) => (
              <div className="gradient-stop-row" key={`age-stop-${index}`}>
                <input
                  aria-label={`Age stop ${index + 1} color`}
                  type="color"
                  value={stop.color}
                  onChange={(event) =>
                    onUpdateAgeGradientStop(index, { color: event.currentTarget.value })
                  }
                />
                <label>
                  <span>Pos %</span>
                  <input
                    max="100"
                    min="0"
                    type="number"
                    value={stop.position}
                    onChange={(event) =>
                      onUpdateAgeGradientStop(index, {
                        position: Number(event.currentTarget.value),
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  className="secondary-action remove-stop"
                  disabled={!canRemoveStop}
                  onClick={() => onRemoveAgeGradientStop(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

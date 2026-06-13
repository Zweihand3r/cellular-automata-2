import { MAX_AGE_GRADIENT_STOPS } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';

export function AgeVisualControls() {
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const addAgeGradientStop = useInstrumentStore((state) => state.addAgeGradientStop);
  const removeAgeGradientStop = useInstrumentStore((state) => state.removeAgeGradientStop);
  const setAgeLength = useInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const updateAgeGradientStop = useInstrumentStore((state) => state.updateAgeGradientStop);
  const canAddStop = ageGradientStops.length < MAX_AGE_GRADIENT_STOPS;
  const canRemoveStop = ageGradientStops.length > 2;

  return (
    <>
      <label className="toggle-row">
        <span>Loop age</span>
        <input
          type="checkbox"
          checked={ageLoop}
          onChange={(event) => setAgeLoop(event.currentTarget.checked)}
        />
      </label>

      <label className="control-row">
        <span>Age length</span>
        <input
          className="visual-number-input"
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
          <button
            type="button"
            className="secondary-action"
            disabled={!canAddStop}
            onClick={addAgeGradientStop}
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
      </div>
    </>
  );
}

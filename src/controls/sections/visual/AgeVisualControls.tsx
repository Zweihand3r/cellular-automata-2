import { MAX_PHASE_LENGTH_STEPS } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { Checkbox } from '../../components/Checkbox';
import { GradientPreview, GradientStopEditor } from './GradientStopEditor';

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
  const randomizeAgeGradientStopColors = useRandomizerStore(
    (state) => state.randomizeAgeGradientStopColors,
  );
  const setAgeLength = useInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const updateAgeGradientStop = useInstrumentStore((state) => state.updateAgeGradientStop);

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
      <Checkbox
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

      <GradientStopEditor
        addStop={addAgeGradientStop}
        applyTimingPreset={applyAgeGradientTimingPreset}
        colorRandomizeLabel="Randomize age stop colors"
        randomizeStopColors={randomizeAgeGradientStopColors}
        removeStop={removeAgeGradientStop}
        stops={ageGradientStops}
        title="Age stops"
        updateStop={updateAgeGradientStop}
      />
    </>
  );
}

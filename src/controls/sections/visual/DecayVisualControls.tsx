import { MAX_PHASE_LENGTH_STEPS } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { Checkbox } from '../../components/Checkbox';
import { GradientPreview, GradientStopEditor } from './GradientStopEditor';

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
  const randomizeDecayGradientStopColors = useRandomizerStore(
    (state) => state.randomizeDecayGradientStopColors,
  );
  const setDecayLength = useInstrumentStore((state) => state.setDecayLength);
  const setDecayLoop = useInstrumentStore((state) => state.setDecayLoop);
  const updateDecayGradientStop = useInstrumentStore((state) => state.updateDecayGradientStop);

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
      <Checkbox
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

      <GradientStopEditor
        addStop={addDecayGradientStop}
        applyTimingPreset={applyDecayGradientTimingPreset}
        colorRandomizeLabel="Randomize decay stop colors"
        randomizeStopColors={randomizeDecayGradientStopColors}
        removeStop={removeDecayGradientStop}
        stops={decayGradientStops}
        title="Decay stops"
        updateStop={updateDecayGradientStop}
      />
    </>
  );
}

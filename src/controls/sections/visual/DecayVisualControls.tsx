import { MAX_PHASE_LENGTH_STEPS } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { Button } from '../../components/Button';
import { Switch } from '../../components/Switch';
import { LockToggle } from '../../components/LockToggle';
import { NumericInput } from '../../components/NumericInput';
import { CompactPhaseTimingControl } from './CompactPhaseTimingControl';
import { GradientPreview, GradientStopEditor } from './GradientStopEditor';
import './VisualLengthRow.css';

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
          <div className="age-preset-summary control-summary-row">
            <div className="control-summary-copy">
              <span>Decay gradient</span>
              <span className="control-summary-detail">
                <CompactPhaseTimingControl
                  length={decayLength}
                  loop={decayLoop}
                  phaseName="Decay"
                  stopCount={decayGradientStops.length}
                  onLengthChange={setDecayLength}
                  onLoopChange={setDecayLoop}
                />
              </span>
            </div>
            <Button onClick={onCustomizeOpen}>
              Customize
            </Button>
          </div>
          <GradientPreview showLabel={false} stops={decayGradientStops} />
        </div>
      </div>
    );
  }

  return (
    <>
      <Switch
        checked={decayLoop}
        label="Decay loop"
        lockTarget="decayLoop"
        onChange={setDecayLoop}
      />

      <div className="control-row visual-length-row">
        <span className="visual-lock-label">
          <span>Decay length</span>
          <LockToggle target="decayLength" />
        </span>
        <NumericInput
          aria-label="Decay length"
          max={MAX_PHASE_LENGTH_STEPS}
          min={1}
          value={decayLength}
          onChange={setDecayLength}
        />
        <output>steps</output>
      </div>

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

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
          <div className="age-preset-summary control-summary-row">
            <div className="control-summary-copy">
              <span>Age gradient</span>
              <span className="control-summary-detail">
                <CompactPhaseTimingControl
                  length={ageLength}
                  loop={ageLoop}
                  phaseName="Age"
                  stopCount={ageGradientStops.length}
                  onLengthChange={setAgeLength}
                  onLoopChange={setAgeLoop}
                />
              </span>
            </div>
            <Button onClick={onCustomizeOpen}>
              Customize
            </Button>
          </div>
          <GradientPreview showLabel={false} stops={ageGradientStops} />
        </div>
      </div>
    );
  }

  return (
    <>
      <Switch
        checked={ageLoop}
        label="Age loop"
        lockTarget="ageLoop"
        onChange={setAgeLoop}
      />

      <div className="control-row visual-length-row">
        <span className="visual-lock-label">
          <span>Age length</span>
          <LockToggle target="ageLength" />
        </span>
        <NumericInput
          aria-label="Age length"
          max={MAX_PHASE_LENGTH_STEPS}
          min={1}
          value={ageLength}
          onChange={setAgeLength}
        />
        <output>steps</output>
      </div>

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

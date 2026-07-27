import { MAX_PHASE_LENGTH_STEPS } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { Switch } from '../../components/ui/Switch';
import { LockToggle } from '../../components/domain/randomizer/LockToggle';
import { CompactGradientSummary } from './CompactGradientSummary';
import { CompactPhaseTimingControl } from './CompactPhaseTimingControl';
import { GradientStopEditor } from './GradientStopEditor';
import { PhaseLengthControl } from './PhaseLengthControl';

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
      <CompactGradientSummary
        detail={(
          <CompactPhaseTimingControl
            length={ageLength}
            loop={ageLoop}
            phaseName="Age"
            stopCount={ageGradientStops.length}
            onLengthChange={setAgeLength}
            onLoopChange={setAgeLoop}
          />
        )}
        stops={ageGradientStops}
        title="Age gradient"
        onCustomize={onCustomizeOpen}
      />
    );
  }

  return (
    <>
      <Switch
        checked={ageLoop}
        label="Age loop"
        lockControl={<LockToggle target="ageLoop" />}
        onChange={setAgeLoop}
      />

      <PhaseLengthControl
        label="Age length"
        lockTarget="ageLength"
        max={MAX_PHASE_LENGTH_STEPS}
        value={ageLength}
        onChange={setAgeLength}
      />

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

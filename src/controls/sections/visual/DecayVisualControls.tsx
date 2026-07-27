import { MAX_PHASE_LENGTH_STEPS } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { Switch } from '../../components/ui/Switch';
import { LockToggle } from '../../components/domain/randomizer/LockToggle';
import { CompactGradientSummary } from './CompactGradientSummary';
import { CompactPhaseTimingControl } from './CompactPhaseTimingControl';
import { GradientStopEditor } from './GradientStopEditor';
import { PhaseLengthControl } from './PhaseLengthControl';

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
      <CompactGradientSummary
        detail={(
          <CompactPhaseTimingControl
            length={decayLength}
            loop={decayLoop}
            phaseName="Decay"
            stopCount={decayGradientStops.length}
            onLengthChange={setDecayLength}
            onLoopChange={setDecayLoop}
          />
        )}
        stops={decayGradientStops}
        title="Decay gradient"
        onCustomize={onCustomizeOpen}
      />
    );
  }

  return (
    <>
      <Switch
        checked={decayLoop}
        label="Decay loop"
        lockControl={<LockToggle target="decayLoop" />}
        onChange={setDecayLoop}
      />

      <PhaseLengthControl
        label="Decay length"
        lockTarget="decayLength"
        max={MAX_PHASE_LENGTH_STEPS}
        value={decayLength}
        onChange={setDecayLength}
      />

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

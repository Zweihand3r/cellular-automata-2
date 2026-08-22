import { MAX_PHASE_LENGTH_STEPS } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { Switch } from '../../components/ui/Switch';
import { LockToggle } from '../../components/domain/randomizer/LockToggle';
import { CompactGradientSummary } from './CompactGradientSummary';
import { CompactPhaseTimingControl } from './CompactPhaseTimingControl';
import { GradientStopEditor } from './GradientStopEditor';
import { PhaseLengthControl } from './PhaseLengthControl';

export type TrailVisualControlsProps = {
  onCustomizeOpen?: () => void;
  variant?: 'compact' | 'editor';
};

export function TrailVisualControls({
  onCustomizeOpen,
  variant = 'editor',
}: TrailVisualControlsProps) {
  const trailGradientStops = useInstrumentStore((state) => state.trailGradientStops);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const applyTrailGradientTimingPreset = useInstrumentStore(
    (state) => state.applyTrailGradientTimingPreset,
  );
  const addTrailGradientStop = useInstrumentStore((state) => state.addTrailGradientStop);
  const removeTrailGradientStop = useInstrumentStore((state) => state.removeTrailGradientStop);
  const randomizeTrailGradientStopColors = useRandomizerStore(
    (state) => state.randomizeTrailGradientStopColors,
  );
  const setTrailLength = useInstrumentStore((state) => state.setTrailLength);
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const updateTrailGradientStop = useInstrumentStore((state) => state.updateTrailGradientStop);

  if (variant === 'compact') {
    return (
      <CompactGradientSummary
        detail={(
          <CompactPhaseTimingControl
            length={trailLength}
            loop={trailLoop}
            phaseName="Trails"
            stopCount={trailGradientStops.length}
            onLengthChange={setTrailLength}
            onLoopChange={setTrailLoop}
          />
        )}
        stops={trailGradientStops}
        title="Trails gradient"
        onCustomize={onCustomizeOpen}
      />
    );
  }

  return (
    <>
      <Switch
        checked={trailLoop}
        label="Trails loop"
        lockControl={<LockToggle target="trailLoop" />}
        onChange={setTrailLoop}
      />

      <PhaseLengthControl
        label="Trails length"
        lockTarget="trailLength"
        max={MAX_PHASE_LENGTH_STEPS}
        value={trailLength}
        onChange={setTrailLength}
      />

      <GradientStopEditor
        addStop={addTrailGradientStop}
        applyTimingPreset={applyTrailGradientTimingPreset}
        colorRandomizeLabel="Randomize Trails stop colors"
        randomizeStopColors={randomizeTrailGradientStopColors}
        removeStop={removeTrailGradientStop}
        stops={trailGradientStops}
        title="Trails stops"
        updateStop={updateTrailGradientStop}
      />
    </>
  );
}

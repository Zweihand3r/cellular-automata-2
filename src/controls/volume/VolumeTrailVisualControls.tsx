import { MAX_PHASE_LENGTH_STEPS } from '../../constants/visualPresets';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { CompactGradientSummary } from '../sections/visual/CompactGradientSummary';
import { CompactPhaseTimingControl } from '../sections/visual/CompactPhaseTimingControl';
import { GradientStopEditor } from '../sections/visual/GradientStopEditor';
import { PhaseLengthControl } from '../sections/visual/PhaseLengthControl';
import { Switch } from '../components/ui/Switch';
import { VolumeLockToggle } from './VolumeLockToggle';

export function VolumeTrailVisualControls({
  onCustomizeOpen,
  variant = 'editor',
}: {
  onCustomizeOpen?: () => void;
  variant?: 'compact' | 'editor';
}) {
  const stops = useVolumeInstrumentStore((state) => state.trailGradientStops);
  const length = useVolumeInstrumentStore((state) => state.trailLength);
  const loop = useVolumeInstrumentStore((state) => state.trailLoop);
  const addStop = useVolumeInstrumentStore((state) => state.addTrailGradientStop);
  const applyDistributionPreset = useVolumeInstrumentStore(
    (state) => state.applyTrailGradientDistributionPreset,
  );
  const removeStop = useVolumeInstrumentStore(
    (state) => state.removeTrailGradientStop,
  );
  const setLength = useVolumeInstrumentStore((state) => state.setTrailLength);
  const setLoop = useVolumeInstrumentStore((state) => state.setTrailLoop);
  const updateStop = useVolumeInstrumentStore(
    (state) => state.updateTrailGradientStop,
  );
  const updateStops = useVolumeInstrumentStore(
    (state) => state.updateTrailGradientStops,
  );
  const randomizeStopColors = useVolumeRandomizerStore(
    (state) => state.randomizeTrailGradientStopColors,
  );

  if (variant === 'compact') {
    return (
      <CompactGradientSummary
        detail={(
          <CompactPhaseTimingControl
            length={length}
            loop={loop}
            phaseName="Trails"
            stopCount={stops.length}
            onLengthChange={setLength}
            onLoopChange={setLoop}
          />
        )}
        stops={stops}
        title="Trails gradient"
        onCustomize={onCustomizeOpen}
      />
    );
  }

  return (
    <>
      <Switch
        ariaLabel="Trails loop"
        checked={loop}
        label="Loop"
        lockControl={<VolumeLockToggle target="trailLoop" />}
        onChange={setLoop}
      />
      <PhaseLengthControl
        ariaLabel="Trails length"
        label="Length"
        lockControl={<VolumeLockToggle target="trailLength" />}
        max={MAX_PHASE_LENGTH_STEPS}
        value={length}
        onChange={setLength}
      />
      <GradientStopEditor
        addStop={addStop}
        applyDistributionPreset={applyDistributionPreset}
        gradientAriaLabel="Trails gradient"
        randomizeStopColors={randomizeStopColors}
        removeStop={removeStop}
        stops={stops}
        title="Gradient stops"
        updateStop={updateStop}
        updateStops={updateStops}
      />
    </>
  );
}

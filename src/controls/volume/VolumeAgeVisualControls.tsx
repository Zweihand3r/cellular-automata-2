import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { AgeVisualControlsView } from '../sections/visual/AgeVisualControlsView';
import { VolumeLockToggle } from './VolumeLockToggle';

export function VolumeAgeVisualControls({
  onCustomizeOpen,
  variant = 'editor',
}: {
  onCustomizeOpen?: () => void;
  variant?: 'compact' | 'editor';
}) {
  const ageGradientStops = useVolumeInstrumentStore(
    (state) => state.ageGradientStops,
  );
  const ageLength = useVolumeInstrumentStore((state) => state.ageLength);
  const ageLoop = useVolumeInstrumentStore((state) => state.ageLoop);
  const addAgeGradientStop = useVolumeInstrumentStore(
    (state) => state.addAgeGradientStop,
  );
  const applyAgeGradientDistributionPreset = useVolumeInstrumentStore(
    (state) => state.applyAgeGradientDistributionPreset,
  );
  const removeAgeGradientStop = useVolumeInstrumentStore(
    (state) => state.removeAgeGradientStop,
  );
  const setAgeLength = useVolumeInstrumentStore(
    (state) => state.setAgeLength,
  );
  const setAgeLoop = useVolumeInstrumentStore(
    (state) => state.setAgeLoop,
  );
  const updateAgeGradientStop = useVolumeInstrumentStore(
    (state) => state.updateAgeGradientStop,
  );
  const updateAgeGradientStops = useVolumeInstrumentStore(
    (state) => state.updateAgeGradientStops,
  );
  const randomizeAgeGradientStopColors = useVolumeRandomizerStore(
    (state) => state.randomizeAgeGradientStopColors,
  );

  return (
    <AgeVisualControlsView
      addStop={addAgeGradientStop}
      applyDistributionPreset={applyAgeGradientDistributionPreset}
      length={ageLength}
      lengthLockControl={<VolumeLockToggle target="ageLength" />}
      loop={ageLoop}
      loopLockControl={<VolumeLockToggle target="ageLoop" />}
      onCustomizeOpen={onCustomizeOpen}
      randomizeStopColors={randomizeAgeGradientStopColors}
      removeStop={removeAgeGradientStop}
      setLength={setAgeLength}
      setLoop={setAgeLoop}
      stops={ageGradientStops}
      updateStop={updateAgeGradientStop}
      updateStops={updateAgeGradientStops}
      variant={variant}
    />
  );
}

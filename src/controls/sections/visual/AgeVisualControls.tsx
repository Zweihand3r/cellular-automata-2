import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { LockToggle } from '../../components/domain/randomizer/LockToggle';
import { AgeVisualControlsView } from './AgeVisualControlsView';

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
  const applyAgeGradientDistributionPreset = useInstrumentStore(
    (state) => state.applyAgeGradientDistributionPreset,
  );
  const removeAgeGradientStop = useInstrumentStore((state) => state.removeAgeGradientStop);
  const randomizeAgeGradientStopColors = useRandomizerStore(
    (state) => state.randomizeAgeGradientStopColors,
  );
  const setAgeLength = useInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const updateAgeGradientStop = useInstrumentStore((state) => state.updateAgeGradientStop);
  const updateAgeGradientStops = useInstrumentStore(
    (state) => state.updateAgeGradientStops,
  );

  return (
    <AgeVisualControlsView
      addStop={addAgeGradientStop}
      applyDistributionPreset={applyAgeGradientDistributionPreset}
      length={ageLength}
      lengthLockControl={<LockToggle target="ageLength" />}
      loop={ageLoop}
      loopLockControl={<LockToggle target="ageLoop" />}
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

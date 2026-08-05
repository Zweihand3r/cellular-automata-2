import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { RandomizerSectionView } from '../components/domain/randomizer/RandomizerSectionView';
import { VolumeRandomizerActionBar } from './VolumeRandomizerActionBar';

export function VolumeRandomizerSection({
  onRandomizerOpen,
}: {
  onRandomizerOpen: () => void;
}) {
  const randomizeAllInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeInstrument,
  );
  const selectedInstrumentFocus = useVolumeRandomizerStore(
    (state) => state.archetypes.instrument,
  );
  const setRandomizerArchetype = useVolumeRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );

  return (
    <RandomizerSectionView
      actionBar={(
        <VolumeRandomizerActionBar
          onConfigure={onRandomizerOpen}
          showResetActions={false}
        />
      )}
      onConfigure={onRandomizerOpen}
      onInstrumentFocusChange={(focus) =>
        setRandomizerArchetype('instrument', focus)}
      onRandomize={randomizeInstrument}
      onRandomizeAll={randomizeAllInstrument}
      selectedInstrumentFocus={selectedInstrumentFocus}
      sectionId="volume-randomizer"
    />
  );
}

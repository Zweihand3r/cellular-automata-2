import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { VOLUME_RANDOMIZER_FOCUS_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';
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
    (state) => state.strategies.instrument,
  );
  const setRandomizerStrategy = useVolumeRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );

  return (
    <RandomizerSectionView
      actionBar={(
        <VolumeRandomizerActionBar
          onConfigure={onRandomizerOpen}
          showResetLocks={false}
          showSectionRolls
        />
      )}
      focusOptions={VOLUME_RANDOMIZER_FOCUS_OPTIONS}
      onConfigure={onRandomizerOpen}
      onForceRandomize={randomizeAllInstrument}
      onInstrumentFocusChange={(focus) =>
        setRandomizerStrategy('instrument', focus)}
      onRandomize={randomizeInstrument}
      selectedInstrumentFocus={selectedInstrumentFocus}
      sectionId="volume-randomizer"
    />
  );
}

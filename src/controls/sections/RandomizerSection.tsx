import { useRandomizerStore } from '../../state/useRandomizerStore';
import { RandomizerActionBar } from '../components/domain/randomizer/RandomizerActionBar';
import { RandomizerSectionView } from '../components/domain/randomizer/RandomizerSectionView';

export type RandomizerSectionProps = {
  onRandomizerOpen: () => void;
};

export function RandomizerSection({ onRandomizerOpen }: RandomizerSectionProps) {
  const selectedInstrumentFocus = useRandomizerStore(
    (state) => state.archetypes.instrument,
  );
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  return (
    <RandomizerSectionView
      actionBar={(
        <RandomizerActionBar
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
      sectionId="randomizer"
    />
  );
}

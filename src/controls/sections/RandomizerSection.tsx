import { useRandomizerStore } from '../../state/useRandomizerStore';
import { RandomizerActionBar } from '../components/domain/randomizer/RandomizerActionBar';
import { RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';
import { RandomizerSectionView } from '../components/domain/randomizer/RandomizerSectionView';

export type RandomizerSectionProps = {
  onRandomizerOpen: () => void;
};

export function RandomizerSection({ onRandomizerOpen }: RandomizerSectionProps) {
  const selectedInstrumentFocus = useRandomizerStore(
    (state) => state.strategies.instrument,
  );
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  return (
    <RandomizerSectionView
      actionBar={(
        <RandomizerActionBar
          onConfigure={onRandomizerOpen}
          showResetLocks={false}
          showSectionRolls
        />
      )}
      focusOptions={RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS}
      onConfigure={onRandomizerOpen}
      onForceRandomize={randomizeAllInstrument}
      onInstrumentFocusChange={(focus) =>
        setRandomizerStrategy('instrument', focus)}
      onRandomize={randomizeInstrument}
      selectedInstrumentFocus={selectedInstrumentFocus}
      sectionId="randomizer"
    />
  );
}

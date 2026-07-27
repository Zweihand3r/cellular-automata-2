import { useRandomizerStore } from '../../state/useRandomizerStore';
import { RandomizerActionBar } from '../components/domain/randomizer/RandomizerActionBar';
import { RandomizerSectionView } from '../components/domain/randomizer/RandomizerSectionView';

export type RandomizerSectionProps = {
  onRandomizerOpen: () => void;
};

export function RandomizerSection({ onRandomizerOpen }: RandomizerSectionProps) {
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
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
      onRandomize={randomizeInstrument}
      onRandomizeAll={randomizeAllInstrument}
      sectionId="randomizer"
    />
  );
}

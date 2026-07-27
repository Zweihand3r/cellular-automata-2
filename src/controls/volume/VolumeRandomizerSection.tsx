import {
  useVolumeRandomizerStore,
} from '../../state/useVolumeRandomizerStore';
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

  return (
    <RandomizerSectionView
      actionBar={(
        <VolumeRandomizerActionBar
          onConfigure={onRandomizerOpen}
          showResetActions={false}
        />
      )}
      onConfigure={onRandomizerOpen}
      onRandomize={randomizeInstrument}
      onRandomizeAll={randomizeAllInstrument}
      sectionId="volume-randomizer"
    />
  );
}

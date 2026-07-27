import { Dices, Shuffle } from 'lucide-react';
import {
  useVolumeRandomizerStore,
} from '../../state/useVolumeRandomizerStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { VolumeRandomizerActionBar } from './VolumeRandomizerActionBar';
import './VolumeRandomizerSection.css';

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
    <CollapsibleSection
      buttons={[
        {
          icon: Dices,
          label: 'Randomize all volume controls',
          onClick: randomizeAllInstrument,
        },
        {
          icon: Shuffle,
          label: 'Randomize unlocked volume controls',
          onClick: randomizeInstrument,
        },
      ]}
      className="volume-randomizer-section"
      sectionId="volume-randomizer"
      titleContextAction={{
        label: 'Open volume randomizer controls',
        onClick: onRandomizerOpen,
      }}
      title="Randomizer"
    >
      <VolumeRandomizerActionBar
        onConfigure={onRandomizerOpen}
        showResetActions={false}
      />
    </CollapsibleSection>
  );
}

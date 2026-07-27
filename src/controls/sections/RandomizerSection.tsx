import { Dices, Shuffle } from 'lucide-react';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { RandomizerActionBar } from '../components/domain/randomizer/RandomizerActionBar';
import './RandomizerSection.css';

export type RandomizerSectionProps = {
  onRandomizerOpen: () => void;
};

export function RandomizerSection({ onRandomizerOpen }: RandomizerSectionProps) {
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Dices,
          label: 'Randomize all',
          onClick: randomizeAllInstrument,
        },
        {
          icon: Shuffle,
          label: 'Randomize instrument',
          onClick: randomizeInstrument,
        },
      ]}
      className="randomizer-section"
      sectionId="randomizer"
      titleContextAction={{
        label: 'Open randomizer controls',
        onClick: onRandomizerOpen,
      }}
      title="Randomizer"
    >
      <RandomizerActionBar
        onConfigure={onRandomizerOpen}
        showResetActions={false}
      />
    </CollapsibleSection>
  );
}

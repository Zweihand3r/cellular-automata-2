import { Dices, Settings2, Shuffle } from 'lucide-react';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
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
          icon: Settings2,
          label: 'Open randomizer',
          onClick: onRandomizerOpen,
        },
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
      icon={Shuffle}
      sectionId="randomizer"
      title="Randomizer"
    >
      <div className="randomizer-action-row">
        <Button
          icon={<Dices size={14} strokeWidth={2.4} />}
          onClick={randomizeAllInstrument}
        >
          Randomize All
        </Button>
        <Button
          icon={<Shuffle size={14} strokeWidth={2.4} />}
          onClick={randomizeInstrument}
        >
          Randomize
        </Button>
      </div>

      <Button
        className="randomizer-open-button"
        fullWidth
        icon={<Settings2 size={14} strokeWidth={2.4} />}
        onClick={onRandomizerOpen}
      >
        Open Randomizer
      </Button>
    </CollapsibleSection>
  );
}

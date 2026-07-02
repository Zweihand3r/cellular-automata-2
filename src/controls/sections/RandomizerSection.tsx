import { Dices, Settings2, Shuffle } from 'lucide-react';
import { useRandomizerStore } from '../../state/useRandomizerStore';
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
        <button
          type="button"
          className="secondary-action"
          onClick={randomizeAllInstrument}
        >
          <Dices size={14} strokeWidth={2.4} />
          Randomize All
        </button>
        <button
          type="button"
          className="secondary-action"
          onClick={randomizeInstrument}
        >
          <Shuffle size={14} strokeWidth={2.4} />
          Randomize
        </button>
      </div>

      <button
        type="button"
        className="secondary-action randomizer-open-button"
        onClick={onRandomizerOpen}
      >
        <Settings2 size={14} strokeWidth={2.4} />
        Open Randomizer
      </button>
    </CollapsibleSection>
  );
}

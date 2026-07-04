import { Dices, Settings2, Shuffle } from 'lucide-react';
import {
  useRandomizerStore,
  type InstrumentArchetypeSelection,
} from '../../state/useRandomizerStore';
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
  const selectedInstrumentArchetype = useRandomizerStore(
    (state) => state.archetypes.instrument,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Settings2,
          label: 'Configure randomizer',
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
      <div className="randomizer-instrument-row">
        <span>Instrument</span>
        <div className="randomizer-instrument-controls">
          <select
            aria-label="Instrument randomizer focus"
            className="randomizer-focus-select"
            value={selectedInstrumentArchetype}
            onChange={(event) =>
              setRandomizerArchetype(
                'instrument',
                event.currentTarget.value as InstrumentArchetypeSelection,
              )}
          >
            <option value="any">Any</option>
            <option value="structured">Structured</option>
          </select>
          <Button
            icon={<Settings2 size={14} strokeWidth={2.4} />}
            onClick={onRandomizerOpen}
          >
            Configure
          </Button>
        </div>
      </div>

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
    </CollapsibleSection>
  );
}

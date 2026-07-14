import { Dices, RotateCcw, Shuffle } from 'lucide-react';
import {
  useRandomizerStore,
  type InstrumentArchetypeSelection,
} from '../../../state/useRandomizerStore';
import { Button } from '../../components/Button';
import { Select } from '../../components/Select';

export function RandomizerActionBar() {
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const resetRandomizerArchetypes = useRandomizerStore(
    (state) => state.resetRandomizerArchetypes,
  );
  const resetRandomizerLocks = useRandomizerStore(
    (state) => state.resetRandomizerLocks,
  );
  const selectedInstrumentArchetype = useRandomizerStore(
    (state) => state.archetypes.instrument,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );

  return (
    <div className="randomizer-screen-actions">
      <div className="randomizer-instrument-row">
        <span>Instrument</span>
        <div className="randomizer-instrument-controls">
          <Select
            ariaLabel="Instrument randomizer focus"
            className="randomizer-focus-select"
            value={selectedInstrumentArchetype}
            options={[
              { value: 'any', label: 'Any' },
              { value: 'structured', label: 'Structured' },
            ]}
            onChange={(nextArchetype) =>
              setRandomizerArchetype(
                'instrument',
                nextArchetype as InstrumentArchetypeSelection,
              )}
          />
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

      <div className="randomizer-action-row">
        <Button
          icon={<RotateCcw size={14} strokeWidth={2.4} />}
          onClick={resetRandomizerLocks}
        >
          Reset Locks
        </Button>
        <Button
          icon={<RotateCcw size={14} strokeWidth={2.4} />}
          onClick={resetRandomizerArchetypes}
        >
          Reset Archetypes
        </Button>
      </div>
    </div>
  );
}

import { Dices, Shuffle } from 'lucide-react';
import { useRandomizerStore } from '../../../state/useRandomizerStore';

export function RandomizerActionBar() {
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);

  return (
    <div className="randomizer-screen-actions">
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
  );
}

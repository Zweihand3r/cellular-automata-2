import { Dices, Shuffle } from 'lucide-react';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { Button } from '../../components/Button';

export function RandomizerActionBar() {
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);

  return (
    <div className="randomizer-screen-actions">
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
  );
}

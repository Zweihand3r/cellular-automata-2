import { Sprout } from 'lucide-react';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { RandomizerTargetSection } from './RandomizerTargetSection';

export function RandomizerSeedSection() {
  const isLocked = useRandomizerStore((state) => state.locks.seed);
  const randomizeSeedSection = useRandomizerStore((state) => state.randomizeSeedSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <RandomizerTargetSection
      icon={Sprout}
      isLocked={isLocked}
      lockSection="seed"
      randomizeLabel="Randomize seed"
      sectionId="randomizer-seed"
      title="Seed"
      onLockToggle={toggleRandomizerLock}
      onRandomize={randomizeSeedSection}
    />
  );
}

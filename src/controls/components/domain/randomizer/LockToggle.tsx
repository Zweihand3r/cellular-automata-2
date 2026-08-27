import { Lock, Unlock } from 'lucide-react';
import { useRandomizerStore, type RandomizerLockSection } from '../../../../state/useRandomizerStore';
import { InlineIconToggle } from '../../ui/InlineIconToggle';

export type LockToggleProps = {
  target: RandomizerLockSection;
  className?: string;
  disabled?: boolean;
};

export function LockToggle({
  className,
  disabled = false,
  target,
}: LockToggleProps) {
  const isLocked = useRandomizerStore((state) => state.locks[target]);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const label = lockTargetLabels[target];

  return (
    <InlineIconToggle
      className={className}
      disabled={disabled}
      icon={Unlock}
      label={`Lock ${label}`}
      pressed={isLocked}
      pressedIcon={Lock}
      pressedLabel={`Unlock ${label}`}
      onToggle={() => toggleRandomizerLock(target)}
    />
  );
}

const lockTargetLabels: Record<RandomizerLockSection, string> = {
  ageLength: 'age length',
  ageLoop: 'age loop',
  backgroundColor: 'background color',
  trailLength: 'Trails length',
  trailLoop: 'Trails loop',
  trailOnset: 'Trails onset',
  rule: 'rule randomizer',
  ruleNeighborhood: 'rule neighborhood',
  seed: 'seed randomizer',
  seedAgeStamp: 'seed age stamp',
  seedMode: 'seed mode',
  seedRegion: 'seed area',
  seedVariant: 'seed variant',
  composition: 'visual composition',
  visual: 'visual randomizer',
};

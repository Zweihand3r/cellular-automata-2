import { Lock, Unlock } from 'lucide-react';
import { useRandomizerStore, type RandomizerLockSection } from '../../../../state/useRandomizerStore';
import { InlineIconToggle } from '../../ui/InlineIconToggle';
import { RANDOMIZER_LOCK_LABELS } from './randomizerLockLabels';

export type LockToggleProps = {
  target: RandomizerLockSection;
  className?: string;
  disabled?: boolean;
  label?: string;
};

export function LockToggle({
  className,
  disabled = false,
  label,
  target,
}: LockToggleProps) {
  const isLocked = useRandomizerStore((state) => state.locks[target]);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const targetLabel = label ?? RANDOMIZER_LOCK_LABELS[target];

  return (
    <InlineIconToggle
      className={className}
      disabled={disabled}
      icon={Unlock}
      label={`Lock ${targetLabel}`}
      pressed={isLocked}
      pressedIcon={Lock}
      pressedLabel={`Unlock ${targetLabel}`}
      onToggle={() => toggleRandomizerLock(target)}
    />
  );
}

import { Lock, Unlock } from 'lucide-react';
import { useRandomizerStore, type RandomizerLockSection } from '../../state/useRandomizerStore';
import './LockToggle.css';

export type LockToggleProps = {
  target: RandomizerLockSection;
  className?: string;
};

export function LockToggle({
  className,
  target,
}: LockToggleProps) {
  const isLocked = useRandomizerStore((state) => state.locks[target]);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const Icon = isLocked ? Lock : Unlock;
  const label = lockTargetLabels[target];
  const activeLabel = `${isLocked ? 'Unlock' : 'Lock'} ${label}`;
  const classes = [
    'lock-toggle',
    isLocked ? 'is-locked' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      aria-label={activeLabel}
      aria-pressed={isLocked}
      data-tooltip={activeLabel}
      title={activeLabel}
      onClick={() => toggleRandomizerLock(target)}
    >
      <Icon size={14} strokeWidth={2.45} />
    </button>
  );
}

const lockTargetLabels: Record<RandomizerLockSection, string> = {
  ageLength: 'age length',
  ageLoop: 'age loop',
  backgroundColor: 'background color',
  decayLength: 'decay length',
  decayLoop: 'decay loop',
  rule: 'rule randomizer',
  ruleNeighborhood: 'rule neighborhood',
  seed: 'seed randomizer',
  shadingMode: 'shading mode',
  visual: 'visual randomizer',
};

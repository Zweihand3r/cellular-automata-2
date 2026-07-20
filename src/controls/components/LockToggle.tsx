import { useRef, useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { useRandomizerStore, type RandomizerLockSection } from '../../state/useRandomizerStore';
import { FloatingTooltip } from './FloatingTooltip';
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
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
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

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltip = () => setIsTooltipVisible(true);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={classes}
        aria-label={activeLabel}
        aria-pressed={isLocked}
        title={activeLabel}
        onBlur={hideTooltip}
        onClick={() => toggleRandomizerLock(target)}
        onFocus={showTooltip}
        onPointerEnter={showTooltip}
        onPointerLeave={hideTooltip}
      >
        <Icon size={14} strokeWidth={2.45} />
      </button>
      <FloatingTooltip
        anchorRef={buttonRef}
        label={activeLabel}
        visible={isTooltipVisible}
      />
    </>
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
  seedAgeStamp: 'seed age stamp',
  seedMode: 'seed mode',
  seedVariant: 'seed variant',
  shadingMode: 'shading mode',
  visual: 'visual randomizer',
};

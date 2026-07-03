import { Lock, Unlock } from 'lucide-react';
import { useRandomizerStore, type RandomizerLockSection } from '../../../state/useRandomizerStore';
import { Toggle } from '../../components/Toggle';

type RandomizerFieldLockProps = {
  lockTarget: RandomizerLockSection;
  title: string;
  value: string;
};

export function RandomizerFieldLock({
  lockTarget,
  title,
  value,
}: RandomizerFieldLockProps) {
  const isLocked = useRandomizerStore((state) => state.locks[lockTarget]);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const LockIcon = isLocked ? Lock : Unlock;

  return (
    <div className="randomizer-field-lock">
      <span>{title}</span>
      <div className="randomizer-field-lock-controls">
        <span className="randomizer-field-value">{value}</span>
        <Toggle
          aria-label={isLocked ? `Unlock ${title}` : `Lock ${title}`}
          icon={<LockIcon size={18} strokeWidth={2.25} />}
          pressed={isLocked}
          pressedIcon={<Lock size={18} strokeWidth={2.25} />}
          onToggle={() => toggleRandomizerLock(lockTarget)}
        />
      </div>
    </div>
  );
}

import { useRandomizerStore, type RandomizerLockSection } from '../../../state/useRandomizerStore';
import {
  RandomizerFieldLockControl,
} from '../../components/domain/randomizer/RandomizerFieldLockControl';

type RandomizerFieldLockProps = {
  lockTarget: RandomizerLockSection;
  title: string;
  value: string;
  detail?: string;
  disabled?: boolean;
};

export function RandomizerFieldLock({
  detail,
  disabled = false,
  lockTarget,
  title,
  value,
}: RandomizerFieldLockProps) {
  const isLocked = useRandomizerStore((state) => state.locks[lockTarget]);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <RandomizerFieldLockControl
      detail={detail}
      disabled={disabled}
      isLocked={isLocked}
      title={title}
      value={value}
      onToggle={() => toggleRandomizerLock(lockTarget)}
    />
  );
}

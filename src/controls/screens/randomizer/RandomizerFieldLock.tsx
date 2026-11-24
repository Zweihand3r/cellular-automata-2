import type { ReactNode } from 'react';
import { useRandomizerStore, type RandomizerLockSection } from '../../../state/useRandomizerStore';
import {
  RandomizerFieldLockControl,
} from '../../components/domain/randomizer/RandomizerFieldLockControl';

type RandomizerFieldLockProps = {
  lockTarget: RandomizerLockSection;
  title: string;
  value: ReactNode;
  detail?: string;
};

export function RandomizerFieldLock({
  detail,
  lockTarget,
  title,
  value,
}: RandomizerFieldLockProps) {
  const isLocked = useRandomizerStore((state) => state.locks[lockTarget]);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <RandomizerFieldLockControl
      detail={detail}
      isLocked={isLocked}
      title={title}
      value={value}
      onToggle={() => toggleRandomizerLock(lockTarget)}
    />
  );
}

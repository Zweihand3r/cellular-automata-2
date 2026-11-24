import type { ReactNode } from 'react';
import {
  useVolumeRandomizerStore,
  type VolumeRandomizerLockSection,
} from '../../state/useVolumeRandomizerStore';
import {
  RandomizerFieldLockControl,
} from '../components/domain/randomizer/RandomizerFieldLockControl';

export function VolumeRandomizerFieldLock({
  detail,
  lockTarget,
  title,
  value,
}: {
  detail?: string;
  lockTarget: VolumeRandomizerLockSection;
  title: string;
  value: ReactNode;
}) {
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks[lockTarget],
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );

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

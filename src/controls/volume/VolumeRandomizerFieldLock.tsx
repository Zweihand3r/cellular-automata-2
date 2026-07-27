import {
  useVolumeRandomizerStore,
  type VolumeRandomizerLockSection,
} from '../../state/useVolumeRandomizerStore';
import {
  RandomizerFieldLockControl,
} from '../components/domain/randomizer/RandomizerFieldLockControl';

export function VolumeRandomizerFieldLock({
  detail,
  disabled = false,
  lockTarget,
  title,
  value,
}: {
  detail?: string;
  disabled?: boolean;
  lockTarget: VolumeRandomizerLockSection;
  title: string;
  value: string;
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
      disabled={disabled}
      isLocked={isLocked}
      title={title}
      value={value}
      onToggle={() => toggleRandomizerLock(lockTarget)}
    />
  );
}

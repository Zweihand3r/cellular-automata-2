import { Lock, Unlock } from 'lucide-react';
import {
  useVolumeRandomizerStore,
  type VolumeRandomizerLockSection,
} from '../../state/useVolumeRandomizerStore';
import { InlineIconToggle } from '../components/ui/InlineIconToggle';
import { VOLUME_LOCK_LABELS } from './volumeLockLabels';

export function VolumeLockToggle({
  className,
  disabled = false,
  target,
}: {
  className?: string;
  disabled?: boolean;
  target: VolumeRandomizerLockSection;
}) {
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks[target],
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const label = VOLUME_LOCK_LABELS[target];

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

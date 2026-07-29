import { Lock, Unlock } from 'lucide-react';
import {
  useVolumeRandomizerStore,
  type VolumeRandomizerLockSection,
} from '../../state/useVolumeRandomizerStore';
import { ToolbarToggle } from '../components/ui/ToolbarToggle';
import { VOLUME_LOCK_LABELS } from './volumeLockLabels';

export function VolumeRandomizerLockToolbarButton({
  target,
}: {
  target: VolumeRandomizerLockSection;
}) {
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks[target],
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const targetLabel = VOLUME_LOCK_LABELS[target];

  return (
    <ToolbarToggle
      label={`Lock ${targetLabel}`}
      pressed={isLocked}
      pressedChildren={<Lock size={14} strokeWidth={2.4} />}
      pressedLabel={`Unlock ${targetLabel}`}
      onToggle={() => toggleRandomizerLock(target)}
    >
      <Unlock size={14} strokeWidth={2.4} />
    </ToolbarToggle>
  );
}

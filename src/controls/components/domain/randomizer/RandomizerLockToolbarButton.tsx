import { Lock, Unlock } from 'lucide-react';
import {
  useRandomizerStore,
  type RandomizerLockSection,
} from '../../../../state/useRandomizerStore';
import { ToolbarToggle } from '../../ui/ToolbarToggle';
import { RANDOMIZER_LOCK_LABELS } from './randomizerLockLabels';

type RandomizerLockToolbarButtonProps = {
  target: RandomizerLockSection;
};

export function RandomizerLockToolbarButton({
  target,
}: RandomizerLockToolbarButtonProps) {
  const isLocked = useRandomizerStore((state) => state.locks[target]);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const targetLabel = RANDOMIZER_LOCK_LABELS[target];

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

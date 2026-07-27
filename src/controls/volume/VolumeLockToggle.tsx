import { Lock, Unlock } from 'lucide-react';
import {
  useVolumeRandomizerStore,
  type VolumeRandomizerLockSection,
} from '../../state/useVolumeRandomizerStore';
import { InlineIconToggle } from '../components/ui/InlineIconToggle';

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

const VOLUME_LOCK_LABELS:
Record<VolumeRandomizerLockSection, string> = {
  ageLength: 'volume age length',
  ageLoop: 'volume age loop',
  backgroundColor: 'volume background color',
  colorMode: 'volume color mode',
  lineages: 'volume lineage randomizer',
  rule: 'volume rule randomizer',
  ruleNeighborhood: 'volume rule neighborhood',
  seed: 'volume seed randomizer',
  seedAgeStamp: 'volume seed age stamp',
  seedInverted: 'volume seed inversion',
  seedMode: 'volume seed mode',
  visual: 'volume visual randomizer',
  volume: 'volume settings randomizer',
  volumeResolution: 'volume resolution',
  worldWrap: 'volume world wrapping',
};

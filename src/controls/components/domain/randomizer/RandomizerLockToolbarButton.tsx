import { Lock, Unlock } from 'lucide-react';
import {
  useRandomizerStore,
  type RandomizerLockSection,
} from '../../../../state/useRandomizerStore';
import { ToolbarToggle } from '../../ui/ToolbarToggle';

type RandomizerLockToolbarButtonProps = {
  target: RandomizerLockSection;
};

const lockTargetLabels: Record<RandomizerLockSection, string> = {
  ageLength: 'age length',
  ageLoop: 'age loop',
  backgroundColor: 'background color',
  trailLength: 'Trails length',
  trailLoop: 'Trails loop',
  trailOnset: 'Trails onset',
  rule: 'rule randomizer',
  ruleNeighborhood: 'rule neighborhood',
  seed: 'seed randomizer',
  seedAgeStamp: 'seed age stamp',
  seedMode: 'seed mode',
  seedRegion: 'seed area',
  seedVariant: 'seed variant',
  composition: 'visual composition',
  visual: 'visual randomizer',
};

export function RandomizerLockToolbarButton({
  target,
}: RandomizerLockToolbarButtonProps) {
  const isLocked = useRandomizerStore((state) => state.locks[target]);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const targetLabel = lockTargetLabels[target];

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

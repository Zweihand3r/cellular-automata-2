import { Binary } from 'lucide-react';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { RuleRandomizerControls } from '../../components/RuleRandomizerControls';
import { RandomizerTargetSection } from './RandomizerTargetSection';

export function RandomizerRuleSection() {
  const isLocked = useRandomizerStore((state) => state.locks.rule);
  const randomizeRuleSection = useRandomizerStore((state) => state.randomizeRuleSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <RandomizerTargetSection
      icon={Binary}
      isLocked={isLocked}
      lockSection="rule"
      randomizeLabel="Randomize rule"
      sectionId="randomizer-rule"
      title="Rule"
      onLockToggle={toggleRandomizerLock}
      onRandomize={randomizeRuleSection}
    >
      <RuleRandomizerControls />
    </RandomizerTargetSection>
  );
}

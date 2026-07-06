import { Binary } from 'lucide-react';
import { getRuleNeighborhood } from '../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { RuleRandomizerControls } from '../../components/RuleRandomizerControls';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import { RandomizerTargetSection } from './RandomizerTargetSection';

export function RandomizerRuleSection() {
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const ruleNeighborhoodLabel = getRuleNeighborhood(ruleNeighborhood).label;
  const isLocked = useRandomizerStore((state) => state.locks.rule);
  const randomizeRuleForCurrentNeighborhood = useRandomizerStore(
    (state) => state.randomizeRuleForCurrentNeighborhood,
  );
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
      onRandomize={randomizeRuleForCurrentNeighborhood}
    >
      <RandomizerFieldLock
        lockTarget="ruleNeighborhood"
        title="Neighborhood"
        value={ruleNeighborhoodLabel}
      />
      <RuleRandomizerControls />
    </RandomizerTargetSection>
  );
}

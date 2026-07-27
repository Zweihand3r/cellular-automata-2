import { getRuleNeighborhood } from '../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { RuleRandomizerControls } from '../../components/domain/rules/RuleRandomizerControls';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';

export function RandomizerRuleSection() {
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const ruleNeighborhoodLabel = getRuleNeighborhood(ruleNeighborhood).label;
  const isLocked = useRandomizerStore((state) => state.locks.rule);
  const randomizeRuleForCurrentNeighborhood = useRandomizerStore(
    (state) => state.randomizeRuleForCurrentNeighborhood,
  );
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel="Randomize rule"
      sectionId="randomizer-rule"
      title="Rule"
      onLockToggle={() => toggleRandomizerLock('rule')}
      onRandomize={randomizeRuleForCurrentNeighborhood}
    >
      <RandomizerFieldLock
        lockTarget="ruleNeighborhood"
        title="Neighborhood"
        value={ruleNeighborhoodLabel}
      />
      <RuleRandomizerControls />
    </RandomizerSectionShell>
  );
}

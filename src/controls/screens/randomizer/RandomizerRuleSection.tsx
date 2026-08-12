import {
  getRuleNeighborhood,
  getRuleNeighborhoodId,
} from '../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { RuleRandomizerControls } from '../../components/domain/rules/RuleRandomizerControls';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';

export function RandomizerRuleSection() {
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const ruleNeighborhood = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const ruleNeighborhoodLabel = getRuleNeighborhood(ruleNeighborhood).label;
  const isLocked = useRandomizerStore((state) => state.locks.rule);
  const randomizeRuleSection = useRandomizerStore(
    (state) => state.randomizeRuleSection,
  );
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel="Randomize rule"
      sectionId="randomizer-rule"
      title="Rule"
      onLockToggle={() => toggleRandomizerLock('rule')}
      onRandomize={randomizeRuleSection}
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

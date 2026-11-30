import {
  getRuleNeighborhood,
  getRuleNeighborhoodId,
} from '../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { RuleRandomizerControls } from '../../components/domain/rules/RuleRandomizerControls';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';
import { useSectionRollLabel } from '../../components/domain/randomizer/useSectionRollLabel';

export function RandomizerRuleSection() {
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const ruleNeighborhood = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const ruleNeighborhoodLabel = getRuleNeighborhood(ruleNeighborhood).label;
  const isLocked = useRandomizerStore((state) => state.locks.rule);
  const keepsNeighborhood = useRandomizerStore(
    (state) => state.locks.ruleNeighborhood,
  );
  const randomizeRuleSectionInFocus = useRandomizerStore(
    (state) => state.randomizeRuleSectionInFocus,
  );
  const randomizeLabel = useSectionRollLabel('Randomize rule', keepsNeighborhood, 'rule');
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel={randomizeLabel}
      sectionId="randomizer-rule"
      title="Rule"
      onLockToggle={() => toggleRandomizerLock('rule')}
      onRandomize={randomizeRuleSectionInFocus}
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

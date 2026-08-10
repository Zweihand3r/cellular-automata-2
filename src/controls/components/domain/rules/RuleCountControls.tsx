import {
  getNeighborCounts,
} from '../../../../simulation/rules/ruleNeighborhood';
import { hasZeroNeighborBirth } from '../../../../simulation/rules/ruleSafety';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import {
  ZERO_NEIGHBOR_BIRTH_CAUTION,
} from './ruleCountCautions';
import { RuleCountRow } from './RuleCountRow';

export function RuleCountControls() {
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const setBirthCounts = useInstrumentStore((state) => state.setBirthCounts);
  const setSurvivalCounts = useInstrumentStore(
    (state) => state.setSurvivalCounts,
  );
  const neighborCounts = getNeighborCounts(ruleNeighborhood);

  return (
    <>
      <RuleCountRow
        activeCounts={rule.birth}
        caution={{
          ...ZERO_NEIGHBOR_BIRTH_CAUTION,
          active: hasZeroNeighborBirth(rule),
        }}
        label="Birth"
        neighborCounts={neighborCounts}
        onChangeCounts={setBirthCounts}
      />
      <RuleCountRow
        activeCounts={rule.survival}
        label="Survival"
        neighborCounts={neighborCounts}
        onChangeCounts={setSurvivalCounts}
      />
    </>
  );
}

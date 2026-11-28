import {
  getActiveRuleNeighborCount,
  type RuleNeighborCount,
} from '../../../../simulation/rules/ruleNeighborhood';
import { hasFlashingZeroNeighborBirth } from '../../../../simulation/rules/ruleSafety';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import {
  ZERO_NEIGHBOR_BIRTH_CAUTION,
} from './ruleCautions';
import { RuleCountRow } from './RuleCountRow';

export function RuleCountControls() {
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const setBirthCounts = useInstrumentStore((state) => state.setBirthCounts);
  const setSurvivalCounts = useInstrumentStore(
    (state) => state.setSurvivalCounts,
  );
  const activeNeighborCount = getActiveRuleNeighborCount(
    ruleNeighborhoodMask,
  );

  return (
    <>
      <RuleCountRow
        activeCounts={rule.birth}
        caution={{
          ...ZERO_NEIGHBOR_BIRTH_CAUTION,
          active: hasFlashingZeroNeighborBirth(rule, activeNeighborCount),
        }}
        label="Birth"
        maxActiveCount={activeNeighborCount}
        neighborCounts={createVisibleRuleNeighborCounts(
          activeNeighborCount,
          rule.birth,
        )}
        onChangeCounts={setBirthCounts}
      />
      <RuleCountRow
        activeCounts={rule.survival}
        label="Survival"
        maxActiveCount={activeNeighborCount}
        neighborCounts={createVisibleRuleNeighborCounts(
          activeNeighborCount,
          rule.survival,
        )}
        onChangeCounts={setSurvivalCounts}
      />
    </>
  );
}

function createVisibleRuleNeighborCounts(
  activeNeighborCount: number,
  selectedCounts: readonly number[],
) {
  const highestSelectedCount = Math.max(0, ...selectedCounts);

  return Array.from(
    { length: Math.max(activeNeighborCount, highestSelectedCount) + 1 },
    (_, count) => count as RuleNeighborCount,
  );
}

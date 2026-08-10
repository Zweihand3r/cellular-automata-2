import { useCallback } from 'react';
import type {
  RuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';

export function useRuleNeighborhoodControl() {
  const ruleNeighborhood = useInstrumentStore(
    (state) => state.ruleNeighborhood,
  );
  const setRuleNeighborhood = useInstrumentStore(
    (state) => state.setRuleNeighborhood,
  );
  const selectNeighborhood = useCallback((
    nextRuleNeighborhood: RuleNeighborhoodId,
  ) => {
    setRuleNeighborhood(nextRuleNeighborhood);
  }, [setRuleNeighborhood]);

  return {
    ruleNeighborhood,
    selectNeighborhood,
  };
}

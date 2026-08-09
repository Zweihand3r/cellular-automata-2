import { useCallback } from 'react';
import type {
  RuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import {
  useRandomizerStore,
} from '../../../../state/useRandomizerStore';

export function useRuleNeighborhoodControl() {
  const ruleNeighborhood = useInstrumentStore(
    (state) => state.ruleNeighborhood,
  );
  const setRuleNeighborhood = useInstrumentStore(
    (state) => state.setRuleNeighborhood,
  );
  const selectedInstrumentFocus = useRandomizerStore(
    (state) => state.strategies.instrument,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const isPinnedByInstrumentFocus =
    selectedInstrumentFocus !== 'any';
  const enableNeighborhoodSelect = useCallback(() => {
    setRandomizerStrategy('instrument', 'any');
  }, [setRandomizerStrategy]);
  const selectNeighborhood = useCallback((
    nextRuleNeighborhood: RuleNeighborhoodId,
  ) => {
    setRuleNeighborhood(nextRuleNeighborhood);
  }, [setRuleNeighborhood]);

  return {
    enableNeighborhoodSelect,
    isPinnedByInstrumentFocus,
    ruleNeighborhood,
    selectNeighborhood,
  };
}

import { useCallback } from 'react';
import type {
  RuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import {
  resetRuleArchetypeToAny,
  useRandomizerStore,
} from '../../../../state/useRandomizerStore';

export function useRuleNeighborhoodControl() {
  const ruleNeighborhood = useInstrumentStore(
    (state) => state.ruleNeighborhood,
  );
  const setRuleNeighborhood = useInstrumentStore(
    (state) => state.setRuleNeighborhood,
  );
  const selectedInstrumentArchetype = useRandomizerStore(
    (state) => state.archetypes.instrument,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const isPinnedByInstrumentArchetype =
    selectedInstrumentArchetype !== 'any';
  const enableNeighborhoodSelect = useCallback(() => {
    setRandomizerArchetype('instrument', 'any');
  }, [setRandomizerArchetype]);
  const selectNeighborhood = useCallback((
    nextRuleNeighborhood: RuleNeighborhoodId,
  ) => {
    setRuleNeighborhood(nextRuleNeighborhood);

    if (nextRuleNeighborhood !== ruleNeighborhood) {
      resetRuleArchetypeToAny();
    }
  }, [ruleNeighborhood, setRuleNeighborhood]);

  return {
    enableNeighborhoodSelect,
    isPinnedByInstrumentArchetype,
    ruleNeighborhood,
    selectNeighborhood,
  };
}

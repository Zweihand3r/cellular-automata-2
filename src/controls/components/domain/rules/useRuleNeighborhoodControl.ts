import { useCallback, useMemo } from 'react';
import {
  getRuleNeighborhood,
  getRuleNeighborhoodId,
  isStandardRuleNeighborhoodId,
  type RuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { RULE_NEIGHBORHOOD_OPTIONS } from './ruleControlOptions';

export const PREVIOUS_CUSTOM_NEIGHBORHOOD_VALUE = 'previous-custom' as const;

export type RuleNeighborhoodControlValue =
  | RuleNeighborhoodId
  | typeof PREVIOUS_CUSTOM_NEIGHBORHOOD_VALUE;

export function useRuleNeighborhoodControl() {
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const previousCustomRuleNeighborhoodMask = useInstrumentStore(
    (state) => state.previousCustomRuleNeighborhoodMask,
  );
  const applyRuleNeighborhoodPreset = useInstrumentStore(
    (state) => state.applyRuleNeighborhoodPreset,
  );
  const restorePreviousCustomRuleNeighborhoodMask = useInstrumentStore(
    (state) => state.restorePreviousCustomRuleNeighborhoodMask,
  );
  const ruleNeighborhood = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const neighborhoodOptions = useMemo(
    () => [
      ...RULE_NEIGHBORHOOD_OPTIONS,
      ...(previousCustomRuleNeighborhoodMask && ruleNeighborhood !== 'custom'
        ? [{
            label: 'Previous Custom',
            value: PREVIOUS_CUSTOM_NEIGHBORHOOD_VALUE,
          }]
        : []),
    ],
    [previousCustomRuleNeighborhoodMask, ruleNeighborhood],
  );
  const selectNeighborhood = useCallback((
    selection: RuleNeighborhoodControlValue,
  ) => {
    if (selection === PREVIOUS_CUSTOM_NEIGHBORHOOD_VALUE) {
      restorePreviousCustomRuleNeighborhoodMask();
    } else if (isStandardRuleNeighborhoodId(selection)) {
      applyRuleNeighborhoodPreset(selection);
    }
  }, [applyRuleNeighborhoodPreset, restorePreviousCustomRuleNeighborhoodMask]);

  return {
    neighborhoodOptions,
    ruleNeighborhood,
    ruleNeighborhoodLabel: getRuleNeighborhood(ruleNeighborhood).label,
    selectNeighborhood,
  };
}

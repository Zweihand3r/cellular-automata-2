import { clampInteger } from '../../utilities/numberUtils';

export const MIN_RULE_STATE_COUNT = 2;
export const MAX_RULE_STATE_COUNT = 256;

export function normalizeRuleStateCount(stateCount: number | undefined) {
  if (stateCount === undefined || !Number.isFinite(stateCount)) {
    return MIN_RULE_STATE_COUNT;
  }

  return clampInteger(
    stateCount,
    MIN_RULE_STATE_COUNT,
    MAX_RULE_STATE_COUNT,
  );
}

export function getRefractoryStateCount(stateCount: number | undefined) {
  return normalizeRuleStateCount(stateCount) - 2;
}

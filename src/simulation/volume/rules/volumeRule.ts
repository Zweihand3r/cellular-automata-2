import {
  getRefractoryStateCount,
  MAX_RULE_STATE_COUNT,
  MIN_RULE_STATE_COUNT,
  normalizeRuleStateCount,
} from '../../rules/ruleStateCount';

export const MIN_VOLUME_STATE_COUNT = MIN_RULE_STATE_COUNT;
export const MAX_VOLUME_STATE_COUNT = MAX_RULE_STATE_COUNT;

export type VolumeRule = {
  birth: readonly number[];
  stateCount: number;
  survival: readonly number[];
};

export function normalizeVolumeStateCount(stateCount: number) {
  return normalizeRuleStateCount(stateCount);
}

export function getVolumeRefractoryStateCount(stateCount: number) {
  return getRefractoryStateCount(stateCount);
}

export function matchesVolumeRule(
  leftRule: VolumeRule,
  rightRule: VolumeRule,
) {
  return leftRule.stateCount === rightRule.stateCount
    && matchesCounts(leftRule.birth, rightRule.birth)
    && matchesCounts(leftRule.survival, rightRule.survival);
}

function matchesCounts(
  leftCounts: readonly number[],
  rightCounts: readonly number[],
) {
  return leftCounts.length === rightCounts.length
    && leftCounts.every((count, index) => count === rightCounts[index]);
}

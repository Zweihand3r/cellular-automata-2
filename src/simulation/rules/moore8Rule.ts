import type { RuleNeighborCount } from './ruleTypes';
import {
  MIN_RULE_STATE_COUNT,
  normalizeRuleStateCount,
} from './ruleStateCount';

export type Moore8NeighborCount = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Moore8Rule = {
  id: string;
  name: string;
  birth: RuleNeighborCount[];
  stateCount?: number;
  survival: RuleNeighborCount[];
};

const neighborCounts: Moore8NeighborCount[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function createCustomMoore8Rule(
  birth: RuleNeighborCount[],
  survival: RuleNeighborCount[],
  stateCount = MIN_RULE_STATE_COUNT,
): Moore8Rule {
  const normalizedStateCount = normalizeRuleStateCount(stateCount);

  return {
    id: 'custom',
    name: 'Custom',
    birth,
    ...(normalizedStateCount === MIN_RULE_STATE_COUNT
      ? {}
      : { stateCount: normalizedStateCount }),
    survival,
  };
}

export function matchesRule(left: Moore8Rule, right: Moore8Rule) {
  return normalizeRuleStateCount(left.stateCount) ===
      normalizeRuleStateCount(right.stateCount)
    && matchesCounts(left.birth, right.birth)
    && matchesCounts(left.survival, right.survival);
}

export { neighborCounts };

function matchesCounts(
  leftCounts: readonly number[],
  rightCounts: readonly number[],
) {
  return leftCounts.length === rightCounts.length
    && leftCounts.every((count, index) => count === rightCounts[index]);
}

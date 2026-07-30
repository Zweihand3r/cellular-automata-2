import type { RuleNeighborCount } from './ruleTypes';

export type Moore8NeighborCount = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Moore8Rule = {
  id: string;
  name: string;
  birth: RuleNeighborCount[];
  survival: RuleNeighborCount[];
};

const neighborCounts: Moore8NeighborCount[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function toggleRuleCount(
  counts: RuleNeighborCount[],
  count: RuleNeighborCount,
) {
  return counts.includes(count)
    ? counts.filter((currentCount) => currentCount !== count)
    : [...counts, count].sort((left, right) => left - right);
}

export function createCustomMoore8Rule(
  birth: RuleNeighborCount[],
  survival: RuleNeighborCount[],
): Moore8Rule {
  return {
    id: 'custom',
    name: 'Custom',
    birth,
    survival,
  };
}

export function matchesRule(left: Moore8Rule, right: Moore8Rule) {
  return matchesCounts(left.birth, right.birth)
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

export type NeighborCount = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type LifeLikeRule = {
  id: string;
  name: string;
  birth: NeighborCount[];
  survival: NeighborCount[];
};

export type RuleMasks = {
  birth: number[];
  survival: number[];
};

const neighborCounts: NeighborCount[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function createRuleMasks(rule: LifeLikeRule): RuleMasks {
  return {
    birth: createMask(rule.birth),
    survival: createMask(rule.survival),
  };
}

export function formatRule(rule: LifeLikeRule) {
  return `B${rule.birth.join('')}/S${rule.survival.join('')}`;
}

export function toggleRuleCount(
  counts: NeighborCount[],
  count: NeighborCount,
) {
  return counts.includes(count)
    ? counts.filter((currentCount) => currentCount !== count)
    : [...counts, count].sort((left, right) => left - right);
}

export function createCustomRule(
  birth: NeighborCount[],
  survival: NeighborCount[],
): LifeLikeRule {
  return {
    id: 'custom',
    name: 'Custom',
    birth,
    survival,
  };
}

export function matchesRule(left: LifeLikeRule, right: LifeLikeRule) {
  return formatRule(left) === formatRule(right);
}

export { neighborCounts };

function createMask(activeCounts: NeighborCount[]) {
  return neighborCounts.map((count) => (activeCounts.includes(count) ? 1 : 0));
}

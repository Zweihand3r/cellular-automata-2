export type Moore8NeighborCount = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Moore8Rule = {
  id: string;
  name: string;
  birth: Moore8NeighborCount[];
  survival: Moore8NeighborCount[];
};

export type Moore8RuleMasks = {
  birth: number[];
  survival: number[];
};

const neighborCounts: Moore8NeighborCount[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function createMoore8RuleMasks(rule: Moore8Rule): Moore8RuleMasks {
  return {
    birth: createMask(rule.birth),
    survival: createMask(rule.survival),
  };
}

export function formatRule(rule: Moore8Rule) {
  return `B${rule.birth.join('')}/S${rule.survival.join('')}`;
}

export function toggleRuleCount(
  counts: Moore8NeighborCount[],
  count: Moore8NeighborCount,
) {
  return counts.includes(count)
    ? counts.filter((currentCount) => currentCount !== count)
    : [...counts, count].sort((left, right) => left - right);
}

export function createCustomMoore8Rule(
  birth: Moore8NeighborCount[],
  survival: Moore8NeighborCount[],
): Moore8Rule {
  return {
    id: 'custom',
    name: 'Custom',
    birth,
    survival,
  };
}

export function matchesRule(left: Moore8Rule, right: Moore8Rule) {
  return formatRule(left) === formatRule(right);
}

export { neighborCounts };

function createMask(activeCounts: Moore8NeighborCount[]) {
  return neighborCounts.map((count) => (activeCounts.includes(count) ? 1 : 0));
}

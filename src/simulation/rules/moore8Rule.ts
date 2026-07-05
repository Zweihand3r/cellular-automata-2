import type { RuleNeighborCount } from './ruleTypes';

export type Moore8NeighborCount = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Moore8Rule = {
  id: string;
  name: string;
  birth: RuleNeighborCount[];
  survival: RuleNeighborCount[];
};

const neighborCounts: Moore8NeighborCount[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function formatRule(rule: Moore8Rule) {
  return `B${formatRuleCounts(rule.birth)}/S${formatRuleCounts(rule.survival)}`;
}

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
  return formatRule(left) === formatRule(right);
}

export { neighborCounts };

function formatRuleCounts(counts: RuleNeighborCount[]) {
  return counts.some((count) => count > 9)
    ? counts.join(',')
    : counts.join('');
}

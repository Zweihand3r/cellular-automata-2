import type { Moore8Rule, Moore8NeighborCount } from './moore8Rule';
import type { RuleNeighborCount } from './ruleTypes';

export type { RuleNeighborCount } from './ruleTypes';

export type RuleNeighborhoodId =
  | 'moore8'
  | 'von-neumann4'
  | 'moore24'
  | 'von-neumann12';

export type RuleNeighborhoodOption = {
  id: RuleNeighborhoodId;
  label: string;
  maxNeighborCount: RuleNeighborCount;
};

export type NeighborhoodRuleMasks = {
  birth: number[];
  neighborhoodId: RuleNeighborhoodId;
  survival: number[];
};

export const RULE_MASK_SIZE = 25;

export const RULE_NEIGHBORHOODS: RuleNeighborhoodOption[] = [
  {
    id: 'moore8',
    label: 'Moore 8',
    maxNeighborCount: 8,
  },
  {
    id: 'von-neumann4',
    label: 'Von Neumann 4',
    maxNeighborCount: 4,
  },
  {
    id: 'moore24',
    label: 'Moore 24',
    maxNeighborCount: 24,
  },
  {
    id: 'von-neumann12',
    label: 'Von Neumann 12',
    maxNeighborCount: 12,
  },
];

export const DEFAULT_RULE_NEIGHBORHOOD: RuleNeighborhoodId = 'moore8';

export function getRuleNeighborhood(neighborhoodId: RuleNeighborhoodId) {
  return RULE_NEIGHBORHOODS.find((neighborhood) => neighborhood.id === neighborhoodId) ??
    RULE_NEIGHBORHOODS[0];
}

export function getNeighborCounts(neighborhoodId: RuleNeighborhoodId) {
  const maxNeighborCount = getRuleNeighborhood(neighborhoodId).maxNeighborCount;

  return Array.from({ length: maxNeighborCount + 1 }, (_, count) => count as RuleNeighborCount);
}

export function createNeighborhoodRuleMasks(
  rule: Moore8Rule,
  neighborhoodId: RuleNeighborhoodId,
): NeighborhoodRuleMasks {
  const maskSize = getRuleNeighborhood(neighborhoodId).maxNeighborCount + 1;

  return {
    birth: createMask(rule.birth, maskSize),
    neighborhoodId,
    survival: createMask(rule.survival, maskSize),
  };
}

export function isMoore8NeighborCount(count: RuleNeighborCount): count is Moore8NeighborCount {
  return count <= 8;
}

function createMask(activeCounts: readonly number[], maskSize = RULE_MASK_SIZE) {
  return Array.from({ length: maskSize }, (_, count) =>
    activeCounts.includes(count) ? 1 : 0,
  );
}

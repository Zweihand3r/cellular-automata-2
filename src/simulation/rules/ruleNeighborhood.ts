import type { Moore8Rule, Moore8NeighborCount } from './moore8Rule';
import { normalizeRuleStateCount } from './ruleStateCount';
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
  notationLabel: string;
};

export type NeighborhoodRuleMasks = {
  birth: number[];
  neighborhoodId: RuleNeighborhoodId;
  stateCount: number;
  survival: number[];
};

export const RULE_MASK_SIZE = 25;

export const RULE_NEIGHBORHOODS: RuleNeighborhoodOption[] = [
  {
    id: 'von-neumann4',
    label: 'Von Neumann 4',
    maxNeighborCount: 4,
    notationLabel: 'VN4',
  },
  {
    id: 'moore8',
    label: 'Moore 8',
    maxNeighborCount: 8,
    notationLabel: 'M8',
  },
  {
    id: 'von-neumann12',
    label: 'Von Neumann 12',
    maxNeighborCount: 12,
    notationLabel: 'VN12',
  },
  {
    id: 'moore24',
    label: 'Moore 24',
    maxNeighborCount: 24,
    notationLabel: 'M24',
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

export function getAdjacentRuleNeighborhood(
  neighborhoodId: RuleNeighborhoodId,
  direction: -1 | 1,
) {
  const currentIndex = RULE_NEIGHBORHOODS.findIndex(
    (neighborhood) => neighborhood.id === neighborhoodId,
  );
  const safeCurrentIndex = currentIndex === -1
    ? RULE_NEIGHBORHOODS.findIndex((neighborhood) => neighborhood.id === DEFAULT_RULE_NEIGHBORHOOD)
    : currentIndex;
  const nextIndex = Math.max(
    0,
    Math.min(RULE_NEIGHBORHOODS.length - 1, safeCurrentIndex + direction),
  );

  return RULE_NEIGHBORHOODS[nextIndex]?.id ?? DEFAULT_RULE_NEIGHBORHOOD;
}

export function createNeighborhoodRuleMasks(
  rule: Moore8Rule,
  neighborhoodId: RuleNeighborhoodId,
): NeighborhoodRuleMasks {
  const maskSize = getRuleNeighborhood(neighborhoodId).maxNeighborCount + 1;

  return {
    birth: createMask(rule.birth, maskSize),
    neighborhoodId,
    stateCount: normalizeRuleStateCount(rule.stateCount),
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

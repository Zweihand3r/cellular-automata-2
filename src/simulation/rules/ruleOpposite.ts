import type { RuleNeighborCount } from './ruleTypes';

type RuleTransitionCounts = {
  birth: readonly number[];
  stateCount: number;
  survival: readonly number[];
};

export type OppositeRule = {
  birth: RuleNeighborCount[];
  stateCount: 2;
  survival: RuleNeighborCount[];
};

// The opposite (complement) of a binary outer-totalistic rule: the same
// dynamics with alive and dead swapped. A cell with n live neighbours sees
// max - n of them in the swapped world, so it is born where the original
// would not let a live cell survive there, and survives where the original
// would not birth: B' = {n : max - n not in S}, S' = {n : max - n not in B}.
// Life (B3/S23) gives AntiLife (B0123478/S01234678). A rule without B0 gains
// B0 and survival at the full count, so its background fills once and holds
// (ruleSafety.ts). Generations rules have no opposite.
export function createOppositeRule(
  rule: RuleTransitionCounts,
  maxNeighborCount: number,
): OppositeRule | undefined {
  if (rule.stateCount !== 2) {
    return undefined;
  }

  const counts = Array.from(
    { length: maxNeighborCount + 1 },
    (_, count) => count as RuleNeighborCount,
  );

  return {
    birth: counts.filter(
      (count) => !rule.survival.includes(maxNeighborCount - count),
    ),
    stateCount: 2,
    survival: counts.filter(
      (count) => !rule.birth.includes(maxNeighborCount - count),
    ),
  };
}

export function isOppositeRule(
  rule: RuleTransitionCounts,
  other: RuleTransitionCounts,
  maxNeighborCount: number,
) {
  const opposite = createOppositeRule(rule, maxNeighborCount);

  return opposite !== undefined
    && other.stateCount === 2
    && countSetsMatch(opposite.birth, other.birth)
    && countSetsMatch(opposite.survival, other.survival);
}

function countSetsMatch(left: readonly number[], right: readonly number[]) {
  const rightCounts = new Set(right);

  return new Set(left).size === rightCounts.size
    && left.every((count) => rightCounts.has(count));
}

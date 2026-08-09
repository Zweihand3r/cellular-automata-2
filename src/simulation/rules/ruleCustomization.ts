import type { OuterTotalisticRule } from './ruleCatalog';

export function ensureCustomOuterTotalisticRule(
  rule: OuterTotalisticRule,
  maxNeighborCount: number,
  matchesCatalog: (candidate: OuterTotalisticRule) => boolean,
): OuterTotalisticRule {
  if (!matchesCatalog(rule)) {
    return rule;
  }

  for (let count = 1; count <= maxNeighborCount; count += 1) {
    const birth = toggleCount(rule.birth, count, true);

    if (birth !== undefined) {
      const candidate = { ...rule, birth };

      if (!matchesCatalog(candidate)) {
        return candidate;
      }
    }
  }

  for (let count = 0; count <= maxNeighborCount; count += 1) {
    const survival = toggleCount(rule.survival, count, false);

    if (survival !== undefined) {
      const candidate = { ...rule, survival };

      if (!matchesCatalog(candidate)) {
        return candidate;
      }
    }
  }

  throw new Error('Unable to create a rule outside the named catalog.');
}

function toggleCount(
  counts: readonly number[],
  count: number,
  requireOne: boolean,
) {
  const activeCounts = new Set(counts);

  if (activeCounts.has(count)) {
    if (requireOne && activeCounts.size === 1) {
      return undefined;
    }

    activeCounts.delete(count);
  } else {
    activeCounts.add(count);
  }

  return [...activeCounts].sort((left, right) => left - right);
}

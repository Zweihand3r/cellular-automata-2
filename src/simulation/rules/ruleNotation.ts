export type RuleNotationRule = {
  birth: readonly number[];
  stateCount?: number;
  survival: readonly number[];
};

export type RuleNotationContext = {
  maxNeighborCount: number;
  neighborhoodLabel?: string;
};

export function formatRuleNotation(
  rule: RuleNotationRule,
  context: RuleNotationContext,
) {
  const notation = [
    `B${formatRuleCounts(rule.birth, context.maxNeighborCount)}`,
    `S${formatRuleCounts(rule.survival, context.maxNeighborCount)}`,
    rule.stateCount === undefined ? null : `C${rule.stateCount}`,
  ].filter((part): part is string => part !== null).join('/');

  return context.neighborhoodLabel
    ? `${context.neighborhoodLabel} · ${notation}`
    : notation;
}

function formatRuleCounts(
  counts: readonly number[],
  maxNeighborCount: number,
) {
  const sortedCounts = [...new Set(counts)].sort((left, right) => left - right);

  if (maxNeighborCount <= 9) {
    return sortedCounts.join('');
  }

  if (sortedCounts.length === 0) {
    return '';
  }

  const ranges: string[] = [];
  let rangeStart = sortedCounts[0];
  let rangeEnd = rangeStart;

  for (let index = 1; index < sortedCounts.length; index += 1) {
    const count = sortedCounts[index];

    if (count === rangeEnd + 1) {
      rangeEnd = count;
      continue;
    }

    ranges.push(formatRange(rangeStart, rangeEnd));
    rangeStart = count;
    rangeEnd = count;
  }

  if (rangeStart !== undefined && rangeEnd !== undefined) {
    ranges.push(formatRange(rangeStart, rangeEnd));
  }

  return ranges.join(',');
}

function formatRange(rangeStart: number, rangeEnd: number) {
  return rangeStart === rangeEnd
    ? `${rangeStart}`
    : `${rangeStart}-${rangeEnd}`;
}

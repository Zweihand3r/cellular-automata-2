import type { RuleNeighborCount } from './ruleTypes';

export type RuleNotationRule = {
  birth: readonly number[];
  stateCount: number;
  survival: readonly number[];
};

export type RuleNotationContext = {
  maxNeighborCount: number;
  neighborhoodLabel?: string;
};

export function parseRuleCounts(
  notation: string,
  maxNeighborCount: number,
): RuleNeighborCount[] {
  if (!Number.isInteger(maxNeighborCount) || maxNeighborCount < 1) {
    throw new Error(
      `Invalid maximum neighbor count: ${maxNeighborCount}.`,
    );
  }

  const normalizedNotation = notation.trim();

  if (normalizedNotation.length === 0) {
    return [];
  }

  const usesDelimitedNotation = maxNeighborCount > 9
    || normalizedNotation.includes(',')
    || normalizedNotation.includes('-');
  const counts = !usesDelimitedNotation
    ? [...normalizedNotation].map(Number)
    : normalizedNotation.split(',').flatMap(parseRuleCountToken);

  if (counts.some(
    (count) => (
      !Number.isInteger(count)
      || count < 0
      || count > maxNeighborCount
    ),
  )) {
    throw new Error(
      `Invalid rule counts "${notation}" for maximum ${maxNeighborCount}.`,
    );
  }

  return Array.from(new Set(counts))
    .sort((left, right) => left - right) as RuleNeighborCount[];
}

export function formatRuleNotation(
  rule: RuleNotationRule,
  context: RuleNotationContext,
) {
  const notation = [
    `B${formatRuleCounts(rule.birth, context.maxNeighborCount)}`,
    `S${formatRuleCounts(rule.survival, context.maxNeighborCount)}`,
    `C${rule.stateCount}`,
  ].join('/');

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

function parseRuleCountToken(token: string) {
  const normalizedToken = token.trim();

  if (!/^\d+(?:-\d+)?$/.test(normalizedToken)) {
    return [Number.NaN];
  }

  const parts = normalizedToken.split('-').map(Number);

  if (parts.length === 1) {
    return parts;
  }

  if (
    parts.length !== 2
    || !Number.isInteger(parts[0])
    || !Number.isInteger(parts[1])
    || parts[0] > parts[1]
  ) {
    return [Number.NaN];
  }

  return Array.from(
    { length: parts[1] - parts[0] + 1 },
    (_, index) => parts[0] + index,
  );
}

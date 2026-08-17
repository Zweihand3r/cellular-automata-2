import type { Moore8Rule, Moore8NeighborCount } from './moore8Rule';
import { normalizeRuleStateCount } from './ruleStateCount';
import type { RuleNeighborCount } from './ruleTypes';

export type { RuleNeighborCount } from './ruleTypes';

export type StandardRuleNeighborhoodId =
  | 'moore8'
  | 'von-neumann4'
  | 'moore24'
  | 'von-neumann12';

export type RuleNeighborhoodId = StandardRuleNeighborhoodId | 'custom';
export type RuleNeighborhoodOffset = readonly [x: number, y: number];

export type RuleNeighborhoodMask = {
  readonly offsets: readonly RuleNeighborhoodOffset[];
};

export type RuleNeighborhoodOption<
  TNeighborhoodId extends RuleNeighborhoodId = RuleNeighborhoodId,
> = {
  id: TNeighborhoodId;
  label: string;
  maxNeighborCount: RuleNeighborCount;
  notationLabel: string;
};

export type NeighborhoodRuleMasks = {
  birth: number[];
  customNeighborhoodMask: number[];
  neighborhoodId: RuleNeighborhoodId;
  stateCount: number;
  survival: number[];
};

export const CUSTOM_RULE_NEIGHBORHOOD_ID = 'custom' as const;
export const MAX_RULE_NEIGHBOR_COUNT: RuleNeighborCount = 24;

export const MOORE24_RULE_NEIGHBORHOOD_OFFSETS: readonly RuleNeighborhoodOffset[] = [
  [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2],
  [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1],
  [-2, 0], [-1, 0], [1, 0], [2, 0],
  [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1],
  [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2],
];

export const RULE_NEIGHBORHOOD_OFFSETS: Record<
  StandardRuleNeighborhoodId,
  readonly RuleNeighborhoodOffset[]
> = {
  'von-neumann4': [
    [0, -1],
    [-1, 0], [1, 0],
    [0, 1],
  ],
  moore8: [
    [-1, -1], [0, -1], [1, -1],
    [-1, 0], [1, 0],
    [-1, 1], [0, 1], [1, 1],
  ],
  'von-neumann12': [
    [0, -2],
    [-1, -1], [0, -1], [1, -1],
    [-2, 0], [-1, 0], [1, 0], [2, 0],
    [-1, 1], [0, 1], [1, 1],
    [0, 2],
  ],
  moore24: MOORE24_RULE_NEIGHBORHOOD_OFFSETS,
};

export const RULE_NEIGHBORHOODS: RuleNeighborhoodOption<
  StandardRuleNeighborhoodId
>[] = [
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

export const CUSTOM_RULE_NEIGHBORHOOD: RuleNeighborhoodOption<'custom'> = {
  id: CUSTOM_RULE_NEIGHBORHOOD_ID,
  label: 'Custom',
  maxNeighborCount: MAX_RULE_NEIGHBOR_COUNT,
  notationLabel: 'Custom',
};

export const DEFAULT_RULE_NEIGHBORHOOD: StandardRuleNeighborhoodId = 'moore8';
export const DEFAULT_RULE_NEIGHBORHOOD_MASK = createRuleNeighborhoodPresetMask(
  DEFAULT_RULE_NEIGHBORHOOD,
);

export function getRuleNeighborhood(
  neighborhoodId: RuleNeighborhoodId,
): RuleNeighborhoodOption {
  if (neighborhoodId === CUSTOM_RULE_NEIGHBORHOOD_ID) {
    return CUSTOM_RULE_NEIGHBORHOOD;
  }

  return RULE_NEIGHBORHOODS.find((neighborhood) => neighborhood.id === neighborhoodId)
    ?? RULE_NEIGHBORHOODS[0];
}

export function getRuleNeighborhoodId(
  mask: RuleNeighborhoodMask,
): RuleNeighborhoodId {
  return RULE_NEIGHBORHOODS.find((neighborhood) =>
    matchesRuleNeighborhoodOffsets(
      mask.offsets,
      RULE_NEIGHBORHOOD_OFFSETS[neighborhood.id],
    ),
  )?.id ?? CUSTOM_RULE_NEIGHBORHOOD_ID;
}

export function getRuleNeighborhoodRange(mask: RuleNeighborhoodMask) {
  return mask.offsets.some(
    ([x, y]) => Math.abs(x) === 2 || Math.abs(y) === 2,
  ) ? 2 : 1;
}

export function getActiveRuleNeighborCount(mask: RuleNeighborhoodMask) {
  return mask.offsets.length;
}

export function getAdjacentRuleNeighborhood(
  neighborhoodId: RuleNeighborhoodId,
  direction: -1 | 1,
) {
  const neighborhoodIds = RULE_NEIGHBORHOODS.map(
    (neighborhood) => neighborhood.id,
  );
  const currentIndex = neighborhoodIds.indexOf(
    isStandardRuleNeighborhoodId(neighborhoodId)
      ? neighborhoodId
      : DEFAULT_RULE_NEIGHBORHOOD,
  );
  const nextIndex = Math.max(
    0,
    Math.min(neighborhoodIds.length - 1, currentIndex + direction),
  );

  return neighborhoodIds[nextIndex] ?? DEFAULT_RULE_NEIGHBORHOOD;
}

export function createNeighborhoodRuleMasks(
  rule: Moore8Rule,
  neighborhoodMask: RuleNeighborhoodMask,
): NeighborhoodRuleMasks {
  const neighborhoodId = getRuleNeighborhoodId(neighborhoodMask);
  const maskSize = getRuleNeighborhood(neighborhoodId).maxNeighborCount + 1;

  return {
    birth: createMask(rule.birth, maskSize),
    customNeighborhoodMask: createSpatialMask(neighborhoodMask),
    neighborhoodId,
    stateCount: normalizeRuleStateCount(rule.stateCount),
    survival: createMask(rule.survival, maskSize),
  };
}

export function createRuleNeighborhoodPresetMask(
  neighborhoodId: StandardRuleNeighborhoodId,
) {
  return createRuleNeighborhoodMask(
    RULE_NEIGHBORHOOD_OFFSETS[neighborhoodId],
  );
}

export function createRuleNeighborhoodMask(
  offsets: readonly RuleNeighborhoodOffset[],
): RuleNeighborhoodMask {
  const offsetKeys = new Set(
    offsets
      .filter(isEditableRuleNeighborhoodOffset)
      .map(getRuleNeighborhoodOffsetKey),
  );
  const normalizedOffsets = MOORE24_RULE_NEIGHBORHOOD_OFFSETS.filter(
    (offset) => offsetKeys.has(getRuleNeighborhoodOffsetKey(offset)),
  ).map(([x, y]): RuleNeighborhoodOffset => [x, y]);

  return {
    offsets: normalizedOffsets.length > 0
      ? normalizedOffsets
      : RULE_NEIGHBORHOOD_OFFSETS[DEFAULT_RULE_NEIGHBORHOOD].map(
          ([x, y]): RuleNeighborhoodOffset => [x, y],
        ),
  };
}

export function isStandardRuleNeighborhoodId(
  value: RuleNeighborhoodId,
): value is StandardRuleNeighborhoodId {
  return value !== CUSTOM_RULE_NEIGHBORHOOD_ID;
}

export function isEditableRuleNeighborhoodOffset(
  offset: readonly unknown[],
): offset is RuleNeighborhoodOffset {
  if (offset.length !== 2) {
    return false;
  }

  const [x, y] = offset;

  return typeof x === 'number'
    && typeof y === 'number'
    && Number.isInteger(x)
    && Number.isInteger(y)
    && Math.abs(x) <= 2
    && Math.abs(y) <= 2
    && (x !== 0 || y !== 0);
}

export function getRuleNeighborhoodOffsetKey(
  [x, y]: RuleNeighborhoodOffset,
) {
  return `${x},${y}`;
}

export function isMoore8NeighborCount(count: RuleNeighborCount): count is Moore8NeighborCount {
  return count <= 8;
}

export function matchesRuleNeighborhoodOffsets(
  left: readonly RuleNeighborhoodOffset[],
  right: readonly RuleNeighborhoodOffset[],
) {
  if (left.length !== right.length) {
    return false;
  }

  const leftOffsetKeys = new Set(left.map(getRuleNeighborhoodOffsetKey));
  const rightOffsetKeys = new Set(right.map(getRuleNeighborhoodOffsetKey));

  return leftOffsetKeys.size === rightOffsetKeys.size
    && [...leftOffsetKeys].every((offsetKey) =>
      rightOffsetKeys.has(offsetKey),
  );
}

function createSpatialMask(neighborhoodMask: RuleNeighborhoodMask) {
  const activeOffsetKeys = new Set(
    neighborhoodMask.offsets.map(getRuleNeighborhoodOffsetKey),
  );

  return MOORE24_RULE_NEIGHBORHOOD_OFFSETS.map((offset) =>
    activeOffsetKeys.has(getRuleNeighborhoodOffsetKey(offset)) ? 1 : 0,
  );
}

function createMask(activeCounts: readonly number[], maskSize: number) {
  return Array.from({ length: maskSize }, (_, count) =>
    activeCounts.includes(count) ? 1 : 0,
  );
}

import { choose, pickWeighted, randomFloat, randomInteger, rollChance } from '../../utilities/randomUtils';
import { createCustomMoore8Rule, type Moore8Rule } from './moore8Rule';
import {
  getRuleNeighborhood,
  type RuleNeighborCount,
  type StandardRuleNeighborhoodId,
} from './ruleNeighborhood';

export type NativeRuleProfileId =
  | 'balanced'
  | 'bloom'
  | 'domain'
  | 'maze'
  | 'parity'
  | 'phoenix'
  | 'sparse-geometry';

export type VolumeRuleProfileId =
  | 'cloud'
  | 'crystal'
  | 'filament';

export type NativeRuleProfileOption = {
  id: NativeRuleProfileId;
  label: string;
};

type NativeRuleContext = {
  maxNeighborCount: number;
};

type ResolvedRuleProfileId =
  | NativeRuleProfileId
  | VolumeRuleProfileId;

type DensityRoundMode = 'ceil' | 'floor' | 'nearest';

type DensityBandOptions = {
  maxCount?: number;
  minCount?: number;
  lowerRound?: DensityRoundMode;
  upperRound?: DensityRoundMode;
};

type DensityRange = readonly [number, number];

type RandomDensityBandOptions = DensityBandOptions & {
  minDensitySpan?: number;
};

const nativeProfileWeights = [
  { value: 'balanced' as const, weight: 0.25 },
  { value: 'maze' as const, weight: 0.18 },
  { value: 'bloom' as const, weight: 0.15 },
  { value: 'sparse-geometry' as const, weight: 0.15 },
  { value: 'domain' as const, weight: 0.12 },
  { value: 'phoenix' as const, weight: 0.1 },
  { value: 'parity' as const, weight: 0.05 },
];

export const NATIVE_RULE_PROFILES: NativeRuleProfileOption[] = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'maze', label: 'Maze' },
  { id: 'bloom', label: 'Bloom' },
  { id: 'sparse-geometry', label: 'Sparse Geometry' },
  { id: 'domain', label: 'Domain' },
  { id: 'phoenix', label: 'Phoenix' },
  { id: 'parity', label: 'Parity' },
];

export type RuleGenerationProfileHint =
  | NativeRuleProfileId
  | VolumeRuleProfileId
  | 'complement'
  | 'dense'
  | 'expanding'
  | 'explosive'
  | 'geometric'
  | 'mobile'
  | 'organic'
  | 'replicative'
  | 'settling';

export function createRandomNeighborhoodRule(
  neighborhoodId: StandardRuleNeighborhoodId,
  profile?: RuleGenerationProfileHint,
): Moore8Rule {
  return createRandomRuleForNeighborCount(
    getRuleNeighborhood(neighborhoodId).maxNeighborCount,
    profile,
  );
}

export function createRandomRuleForNeighborCount(
  maxNeighborCount: number,
  profile?: RuleGenerationProfileHint,
): Moore8Rule {
  const context = {
    maxNeighborCount: Math.max(1, Math.floor(maxNeighborCount)),
  };
  const resolvedProfile = resolveRuleProfile(profile);

  return normalizeRule(
    createRuleForProfile(context, resolvedProfile),
    context,
  );
}

export function createRandomStructuredNeighborhoodRule(
  neighborhoodId: StandardRuleNeighborhoodId,
): Moore8Rule {
  return createRandomStructuredRuleForNeighborCount(
    getRuleNeighborhood(neighborhoodId).maxNeighborCount,
  );
}

export function createRandomStructuredRuleForNeighborCount(
  maxNeighborCount: number,
): Moore8Rule {
  const context = {
    maxNeighborCount: Math.max(1, Math.floor(maxNeighborCount)),
  };
  const nativeProfile = choose([
    'balanced',
    'maze',
    'sparse-geometry',
  ] as const);

  return normalizeRule(
    createRuleForProfile(context, nativeProfile),
    context,
  );
}

function resolveRuleProfile(
  profile: RuleGenerationProfileHint | undefined,
): ResolvedRuleProfileId {
  if (!profile) {
    return pickWeighted(nativeProfileWeights);
  }

  if (isVolumeRuleProfile(profile)) {
    return profile;
  }

  if (isNativeRuleProfile(profile)) {
    return profile;
  }

  if (profile === 'expanding') {
    return 'bloom';
  }

  if (profile === 'dense' || profile === 'organic') {
    return 'domain';
  }

  if (profile === 'explosive') {
    return 'phoenix';
  }

  if (profile === 'geometric' || profile === 'replicative') {
    return rollChance(0.55) ? 'sparse-geometry' : 'parity';
  }

  return 'balanced';
}

function createRuleForProfile(
  context: NativeRuleContext,
  profile: ResolvedRuleProfileId,
) {
  if (profile === 'crystal') {
    return createCrystalRule(context);
  }

  if (profile === 'filament') {
    return createFilamentRule(context);
  }

  if (profile === 'cloud') {
    return createCloudRule(context);
  }

  if (profile === 'maze') {
    return createMazeRule(context);
  }

  if (profile === 'bloom') {
    return createBloomRule(context);
  }

  if (profile === 'domain') {
    return createDomainRule(context);
  }

  if (profile === 'phoenix') {
    return createPhoenixRule(context);
  }

  if (profile === 'parity') {
    return createParityRule(context);
  }

  if (profile === 'sparse-geometry') {
    return createSparseGeometryRule(context);
  }

  return createBalancedRule(context);
}

function createCrystalRule(context: NativeRuleContext) {
  return {
    birth: createDensityCluster(
      context,
      context.maxNeighborCount <= 6 ? 0.16 : 0.18,
      context.maxNeighborCount <= 6 ? 0.34 : 0.28,
      0,
    ),
    survival: createRandomDensityBand(
      context,
      [0.08, 0.18],
      [0.24, 0.42],
      {
        minCount: 1,
        minDensitySpan: 0.12,
        lowerRound: 'floor',
        upperRound: 'ceil',
      },
    ),
  };
}

function createFilamentRule(context: NativeRuleContext) {
  return {
    birth: createDensityCluster(context, 0.16, 0.3, 0),
    survival: createRandomDensityBand(
      context,
      [0.04, 0.16],
      [0.38, 0.62],
      {
        minCount: 1,
        minDensitySpan: 0.3,
        lowerRound: 'floor',
        upperRound: 'ceil',
      },
    ),
  };
}

function createCloudRule(context: NativeRuleContext) {
  return {
    birth: createDensityCluster(context, 0.28, 0.44, 1),
    survival: createRandomDensityBand(
      context,
      [0.18, 0.32],
      [0.46, 0.68],
      {
        minCount: 1,
        minDensitySpan: 0.2,
        lowerRound: 'floor',
        upperRound: 'ceil',
      },
    ),
  };
}

function createBalancedRule(context: NativeRuleContext) {
  return {
    birth: createDensityCluster(context, 0.32, 0.45, rollChance(0.25) ? 1 : 0),
    survival: createRandomDensityBand(context, [0.14, 0.27], [0.34, 0.55], {
      minCount: 1,
      minDensitySpan: 0.12,
      lowerRound: 'floor',
      upperRound: 'ceil',
    }),
  };
}

function createMazeRule(context: NativeRuleContext) {
  return {
    birth: createDensityCluster(context, 0.3, 0.42, 0),
    survival: createRandomDensityBand(context, [0.06, 0.2], [0.48, 0.74], {
      minCount: 1,
      minDensitySpan: 0.36,
      lowerRound: 'floor',
      upperRound: 'ceil',
    }),
  };
}

function createBloomRule(context: NativeRuleContext) {
  return {
    birth: createDensityCluster(context, 0.28, 0.42, rollChance(0.3) ? 1 : 0),
    survival: createBloomSurvivalCounts(context),
  };
}

function createDomainRule(context: NativeRuleContext) {
  return {
    birth: createDensityThreshold(context, randomFloat(0.5, 0.72), { minCount: 1 }),
    survival: createDensityThreshold(context, randomFloat(0.38, 0.62), { minCount: 1 }),
  };
}

function createPhoenixRule(context: NativeRuleContext) {
  return {
    birth: createDensityCluster(context, 0.2, 0.45, rollChance(0.45) ? 1 : 0),
    survival: createPhoenixSurvivalCounts(),
  };
}

function createParityRule(context: NativeRuleContext) {
  const birthParity = randomInteger(0, 1);
  const survivalParity = rollChance(0.5) ? birthParity : 1 - birthParity;

  return {
    birth: createParityCounts(context, birthParity, false),
    survival: createParityCounts(context, survivalParity, true),
  };
}

function createSparseGeometryRule(context: NativeRuleContext) {
  const maxCount = context.maxNeighborCount;
  const lowCeiling = Math.max(1, Math.min(maxCount, Math.round(maxCount * 0.16)));
  const birthAnchor = randomInteger(1, lowCeiling);
  const survivalAnchor = randomInteger(1, lowCeiling);

  return {
    birth: rollChance(0.25)
      ? rangeCounts(birthAnchor, Math.min(maxCount, birthAnchor + 1))
      : [birthAnchor as RuleNeighborCount],
    survival: rollChance(0.4)
      ? rangeCounts(survivalAnchor, Math.min(maxCount, survivalAnchor + 1))
      : [survivalAnchor as RuleNeighborCount],
  };
}

function createBloomSurvivalCounts(context: NativeRuleContext) {
  if (rollChance(0.25)) {
    return createDensityBand(context, 0, 1, {
      minCount: rollChance(0.45) ? 0 : 1,
      lowerRound: 'floor',
      upperRound: 'ceil',
    });
  }

  return createRandomDensityBand(context, [0, 0.16], [0.66, 1], {
    minCount: rollChance(0.45) ? 0 : 1,
    minDensitySpan: 0.6,
    lowerRound: 'floor',
    upperRound: 'ceil',
  });
}

function createPhoenixSurvivalCounts() {
  if (rollChance(0.65)) {
    return [];
  }

  return rollChance(0.7)
    ? [0 as RuleNeighborCount]
    : [1 as RuleNeighborCount];
}

function createDensityCluster(
  context: NativeRuleContext,
  minDensity: number,
  maxDensity: number,
  radius: number,
) {
  const centerCount = densityToCount(
    randomFloat(minDensity, maxDensity),
    context.maxNeighborCount,
    'nearest',
  );
  const start = Math.max(1, centerCount - radius);
  const end = Math.min(context.maxNeighborCount, centerCount + radius);

  return rangeCounts(start, end);
}

function createRandomDensityBand(
  context: NativeRuleContext,
  lowerDensityRange: DensityRange,
  upperDensityRange: DensityRange,
  options: RandomDensityBandOptions = {},
) {
  const lowerDensity = randomFloat(lowerDensityRange[0], lowerDensityRange[1]);
  const minUpperDensity = Math.max(
    upperDensityRange[0],
    lowerDensity + (options.minDensitySpan ?? 0),
  );
  const upperDensity = randomFloat(
    minUpperDensity,
    Math.max(minUpperDensity, upperDensityRange[1]),
  );

  return createDensityBand(context, lowerDensity, upperDensity, options);
}

function createDensityBand(
  context: NativeRuleContext,
  minDensity: number,
  maxDensity: number,
  options: DensityBandOptions = {},
) {
  const minCount = options.minCount ?? 0;
  const maxCount = options.maxCount ?? context.maxNeighborCount;
  const start = Math.max(
    minCount,
    densityToCount(
      minDensity,
      context.maxNeighborCount,
      options.lowerRound ?? 'nearest',
    ),
  );
  const end = Math.min(
    maxCount,
    densityToCount(
      maxDensity,
      context.maxNeighborCount,
      options.upperRound ?? 'nearest',
    ),
  );

  return rangeCounts(Math.min(start, end), Math.max(start, end));
}

function createDensityThreshold(
  context: NativeRuleContext,
  density: number,
  options: Pick<DensityBandOptions, 'minCount'> = {},
) {
  const start = Math.max(
    options.minCount ?? 0,
    densityToCount(density, context.maxNeighborCount, 'ceil'),
  );

  return rangeCounts(start, context.maxNeighborCount);
}

function isNativeRuleProfile(
  profile: RuleGenerationProfileHint,
): profile is NativeRuleProfileId {
  return NATIVE_RULE_PROFILES.some((option) => option.id === profile);
}

function isVolumeRuleProfile(
  profile: RuleGenerationProfileHint,
): profile is VolumeRuleProfileId {
  return profile === 'cloud'
    || profile === 'crystal'
    || profile === 'filament';
}

function createParityCounts(
  context: NativeRuleContext,
  parity: number,
  includeZero: boolean,
) {
  const counts: RuleNeighborCount[] = [];
  const start = includeZero ? 0 : 1;

  for (let count = start; count <= context.maxNeighborCount; count += 1) {
    if (count % 2 === parity) {
      counts.push(count as RuleNeighborCount);
    }
  }

  return counts;
}

function densityToCount(
  density: number,
  maxNeighborCount: number,
  roundMode: DensityRoundMode,
) {
  const scaledCount = density * maxNeighborCount;

  if (roundMode === 'floor') {
    return clampCount(Math.floor(scaledCount), maxNeighborCount);
  }

  if (roundMode === 'ceil') {
    return clampCount(Math.ceil(scaledCount), maxNeighborCount);
  }

  return clampCount(Math.round(scaledCount), maxNeighborCount);
}

function normalizeRule(
  rule: Pick<Moore8Rule, 'birth' | 'survival'>,
  context: NativeRuleContext,
) {
  const birth = dedupeSortCounts(rule.birth).filter((count) => count <= context.maxNeighborCount);
  const survival = dedupeSortCounts(rule.survival).filter(
    (count) => count <= context.maxNeighborCount,
  );

  return createCustomMoore8Rule(
    birth.length > 0 ? birth : [1 as RuleNeighborCount],
    survival,
  );
}

function clampCount(count: number, maxNeighborCount: number) {
  return Math.max(0, Math.min(maxNeighborCount, count));
}

function dedupeSortCounts(counts: readonly RuleNeighborCount[]) {
  return Array.from(new Set(counts)).sort((left, right) => left - right);
}

function rangeCounts(start: number, end: number) {
  const counts: RuleNeighborCount[] = [];

  for (let count = start; count <= end; count += 1) {
    counts.push(count as RuleNeighborCount);
  }

  return counts;
}

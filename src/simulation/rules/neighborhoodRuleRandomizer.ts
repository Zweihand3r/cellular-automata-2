import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import { pickWeightedKey, randomFloat, randomInteger, rollChance } from '../../utilities/randomUtils';
import { createCustomMoore8Rule, type Moore8Rule } from './moore8Rule';
import {
  getRuleNeighborhood,
  type RuleNeighborCount,
  type StandardRuleNeighborhoodId,
} from './ruleNeighborhood';

export type NativeRuleProfileId =
  | 'balanced'
  | 'bloom'
  | 'circuit'
  | 'domain'
  | 'maze'
  | 'parity'
  | 'phoenix'
  | 'sparse-geometry'
  | 'traces';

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

export const NATIVE_RULE_PROFILES: NativeRuleProfileOption[] = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'maze', label: 'Maze' },
  { id: 'bloom', label: 'Bloom' },
  { id: 'sparse-geometry', label: 'Sparse Geometry' },
  { id: 'domain', label: 'Domain' },
  { id: 'phoenix', label: 'Phoenix' },
  { id: 'parity', label: 'Parity' },
  { id: 'circuit', label: 'Circuit' },
  { id: 'traces', label: 'Traces' },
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

function resolveRuleProfile(
  profile: RuleGenerationProfileHint | undefined,
): ResolvedRuleProfileId {
  if (!profile) {
    return pickWeightedKey(RANDOMIZER_CONFIG['2d'].rule.proceduralProfileWeights.random);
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

  if (profile === 'circuit') {
    return createCircuitRule(context);
  }

  if (profile === 'traces') {
    return createTracesRule(context);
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

// A birth centre under 0.37 of the neighbours drops the counts that seldom
// grow corridors (B2 of 4, B5 of 12, B10 of 24); Moore 8 keeps B2 and B3.
function createMazeRule(context: NativeRuleContext) {
  return {
    birth: createDensityCluster(context, 0.3, 0.37, 0),
    survival: createRandomDensityBand(context, [0.06, 0.2], [0.48, 0.74], {
      minCount: 1,
      minDensitySpan: 0.36,
      lowerRound: 'floor',
      upperRound: 'ceil',
    }),
  };
}

// The BelZhab Sediment family (B23/S145678, S0 optional) scaled by neighbour
// density. In Moore 8 it builds lasting bars and pads on a wave board from 6+
// states; scaled versions in other neighbourhoods do not keep that look.
function createCircuitRule(context: NativeRuleContext) {
  const maxCount = context.maxNeighborCount;
  const count = (density: number, round: DensityRoundMode = 'nearest') =>
    densityToCount(density, maxCount, round) as RuleNeighborCount;

  return {
    birth: dedupeSortCounts([count(0.25), count(0.375)]),
    survival: dedupeSortCounts([
      ...(rollChance(0.5) ? [0 as RuleNeighborCount] : []),
      count(0.125),
      ...rangeCounts(count(0.5, 'ceil'), maxCount),
    ]),
  };
}

// Modelled on the trail-drawn presets (Star Wars, Transers, Bombers...): in
// Moore 8, B2 with an occasional birth from 5 to 8 and survival S345 plus a
// few of 0, 6, 7, 8. Moving shapes leave lasting tracks behind them; scaled
// versions in other neighbourhoods are untested.
function createTracesRule(context: NativeRuleContext) {
  const maxCount = context.maxNeighborCount;
  const count = (density: number, round: DensityRoundMode = 'nearest') =>
    densityToCount(density, maxCount, round) as RuleNeighborCount;
  const highCounts = rangeCounts(count(0.75), maxCount);

  return {
    birth: dedupeSortCounts([
      count(0.25),
      ...(rollChance(0.25)
        ? [randomInteger(count(0.625, 'ceil'), maxCount) as RuleNeighborCount]
        : []),
    ]),
    survival: dedupeSortCounts([
      ...rangeCounts(count(0.375), count(0.625)),
      ...[0 as RuleNeighborCount, ...highCounts].filter(() => rollChance(0.25)),
    ]),
  };
}

function createBloomRule(context: NativeRuleContext) {
  return {
    birth: createDensityCluster(context, 0.28, 0.42, rollChance(0.3) ? 1 : 0),
    survival: createBloomSurvivalCounts(context),
  };
}

// Live and dead territories that keep merging from balanced noise. Births
// are the majority (over half the neighbours) plus one count two below it,
// never under a third of the neighbours; just below the majority (Von
// Neumann 4) the majority's lowest count is dropped too, as in a twisted
// majority. Half the time the lowest majority count left is also dropped.
// Plain majorities freeze at once and lower births churn. Survival mirrors
// birth, so neither side is favoured and the seed's balance decides.
function createDomainRule(context: NativeRuleContext) {
  const maxCount = context.maxNeighborCount;
  const majority = Math.floor(maxCount / 2) + 1;
  const extraBirth = Math.max(Math.ceil(maxCount / 3), majority - 2);
  const birth = new Set<number>(rangeCounts(majority, maxCount));

  if (extraBirth < majority) {
    birth.add(extraBirth);
  }

  if (extraBirth === majority - 1) {
    birth.delete(majority);
  }

  const majorityBirths = [...birth].filter((count) => count >= majority);

  if (majorityBirths.length > 1 && rollChance(0.5)) {
    birth.delete(Math.min(...majorityBirths));
  }

  return {
    birth: [...birth] as RuleNeighborCount[],
    survival: createMirroredSurvival(birth, maxCount),
  };
}

// A live cell with s neighbours survives exactly when a dead cell with
// maxCount - s neighbours is not born, so swapping live and dead cells gives
// the same rule.
function createMirroredSurvival(
  birth: ReadonlySet<number>,
  maxCount: number,
) {
  return rangeCounts(0, maxCount).filter((count) => !birth.has(maxCount - count));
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

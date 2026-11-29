import { randomFloat, randomInteger, rollChance } from '../../utilities/randomUtils';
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
  | 'geometric'
  | 'maze'
  | 'parity'
  | 'phoenix'
  | 'sparse-geometry'
  | 'traces'
  | 'unshaped'
  | 'waves'
  | 'worms'
  | 'microbes';

export type VolumeRuleProfileId =
  | 'cloud'
  | 'crystal'
  | 'filament';

type NativeRuleContext = {
  maxNeighborCount: number;
};

// Generators for Volume Patterns (Crystal, Bursts, Fractals). They model no
// published preset family, so research profile tags never use them.
export type VolumePatternRuleProfileId = 'bursts' | 'crystal-growth' | 'fractal';

export type RuleGenerationProfileId =
  | NativeRuleProfileId
  | VolumeRuleProfileId
  | VolumePatternRuleProfileId;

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

export function createRandomNeighborhoodRule(
  neighborhoodId: StandardRuleNeighborhoodId,
  profile: RuleGenerationProfileId,
): Moore8Rule {
  return createRandomRuleForNeighborCount(
    getRuleNeighborhood(neighborhoodId).maxNeighborCount,
    profile,
  );
}

export function createRandomRuleForNeighborCount(
  maxNeighborCount: number,
  profile: RuleGenerationProfileId,
): Moore8Rule {
  const context = {
    maxNeighborCount: Math.max(1, Math.floor(maxNeighborCount)),
  };

  return normalizeRule(
    createRuleForProfile(context, profile),
    context,
  );
}

function createRuleForProfile(
  context: NativeRuleContext,
  profile: RuleGenerationProfileId,
) {
  if (profile === 'crystal') {
    return createCrystalRule(context);
  }

  if (profile === 'crystal-growth') {
    return createCrystalGrowthRule(context);
  }

  if (profile === 'bursts') {
    return createBurstsRule(context);
  }

  if (profile === 'fractal') {
    return createFractalRule(context);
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
    return createCircuitRule();
  }

  if (profile === 'traces') {
    return createTracesRule();
  }

  if (profile === 'unshaped') {
    return createUnshapedRule(context);
  }

  if (profile === 'waves') {
    return createWavesRule();
  }

  if (profile === 'geometric') {
    return createGeometricRule();
  }

  if (profile === 'worms') {
    return createWormsRule();
  }

  if (profile === 'microbes') {
    return createMicrobesRule();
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

// Volume Crystal, tuned for Von Neumann 6: births from one neighbour plus
// up to two higher counts, never 2 and 3 together. More births, or 2 and 3,
// grow a smooth solid block. Every count survives, so grown cells hold: a
// faceted, patterned crystal grows from a small seed and freezes once it
// stops. Elsewhere one or two extra births are too few for that look.
function createCrystalGrowthRule(context: NativeRuleContext) {
  const extraCount = rollChance(0.2) ? 0 : rollChance(0.6) ? 1 : 2;
  const candidates = rangeCounts(2, context.maxNeighborCount);
  const extraBirths: RuleNeighborCount[] = [];

  while (extraBirths.length < extraCount && candidates.length > 0) {
    const [count] = candidates.splice(
      randomInteger(0, candidates.length - 1),
      1,
    );
    const pairsWith = count === 2 ? 3 : count === 3 ? 2 : undefined;

    if (pairsWith === undefined || !extraBirths.includes(pairsWith as RuleNeighborCount)) {
      extraBirths.push(count);
    }
  }

  return {
    birth: dedupeSortCounts([1 as RuleNeighborCount, ...extraBirths]),
    survival: rangeCounts(0, context.maxNeighborCount),
  };
}

// Volume Bursts: Generations rules whose cells fire together, so the volume
// flashes, waits out its refractory states, and fires again from the embers
// the last burst left. Surveyed from noise at 32³ to 40³: in Moore 26, births
// from a run of one to three counts starting at 2 to 4 with survival S23,
// S34, S345, S456, or S4567 pulsed in 44 of 45 combinations; in Von Neumann
// 6, births B1, B12, or B123 with S1 or S23 did. Other survival bands churn,
// freeze into lumps, or die. The state count sets the tempo and must be long
// (Bursts' state-count bands): below about 16 states the volume churns.
const BURSTS_MOORE26_SURVIVALS: readonly (readonly RuleNeighborCount[])[] = [
  [2, 3],
  [3, 4],
  [3, 4, 5],
  [4, 5, 6],
  [4, 5, 6, 7],
];
const BURSTS_VON_NEUMANN6_SURVIVALS: readonly (readonly RuleNeighborCount[])[] = [
  [1],
  [2, 3],
];

function createBurstsRule(context: NativeRuleContext) {
  if (context.maxNeighborCount <= 6) {
    return {
      birth: rangeCounts(1, randomInteger(1, 3)),
      survival: pickCounts(BURSTS_VON_NEUMANN6_SURVIVALS),
    };
  }

  const firstBirth = randomInteger(2, 4);

  return {
    birth: rangeCounts(firstBirth, firstBirth + randomInteger(0, 2)),
    survival: pickCounts(BURSTS_MOORE26_SURVIVALS),
  };
}

// Volume Fractals: the parity rules, which are linear. Fredkin's rule (odd
// births, even survival) makes a cell the parity of itself and its
// neighbours; Replicator (odd births and survival) the parity of its
// neighbours. From a small seed both grow nested, self-similar copies of
// it, and in a cube of the right size the fronts cancel back to the seed.
function createFractalRule(context: NativeRuleContext) {
  const odd = parityCounts(1, context.maxNeighborCount);

  return {
    birth: odd,
    survival: rollChance(0.5)
      ? parityCounts(0, context.maxNeighborCount)
      : [...odd],
  };
}

function parityCounts(first: 0 | 1, maxNeighborCount: number) {
  const counts: RuleNeighborCount[] = [];

  for (let count = first; count <= maxNeighborCount; count += 2) {
    counts.push(count as RuleNeighborCount);
  }

  return counts;
}

function pickCounts(options: readonly (readonly RuleNeighborCount[])[]) {
  return [...options[randomInteger(0, options.length - 1)]];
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

// A birth centre under 0.37 of the neighbours keeps births low enough to grow
// corridors (B2 and B3 in Moore 8, the Maze focus's only neighbourhood);
// Volume's maze rules scale the same densities.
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

// Circuit, Traces, and Waves rules are Moore 8 counts, since those focuses
// support only Moore 8. Random and the Forms draw these profiles in every
// neighbourhood; elsewhere counts above the neighbourhood size drop out and
// the look is not expected.

// The BelZhab Sediment family, B23/S145678 with S0 half the time: lasting
// bars and pads on a wave board from 6+ states.
function createCircuitRule() {
  return {
    birth: [2, 3] as RuleNeighborCount[],
    survival: [
      ...(rollChance(0.5) ? [0] : []),
      1,
      ...rangeCounts(4, 8),
    ] as RuleNeighborCount[],
  };
}

// Modelled on the trail-drawn presets (Star Wars, Transers, Bombers...): B2
// with an occasional birth from 5 to 8, and S345 plus a few of 0, 6, 7, 8.
// Moving shapes leave lasting tracks behind them.
function createTracesRule() {
  return {
    birth: dedupeSortCounts([
      2,
      ...(rollChance(0.25) ? [randomInteger(5, 8)] : []),
    ] as RuleNeighborCount[]),
    survival: dedupeSortCounts([
      ...rangeCounts(3, 5),
      ...[0, 6, 7, 8].filter(() => rollChance(0.25)),
    ] as RuleNeighborCount[]),
  };
}

// Worms in Moore 8 (worm survey). Two rolls in three grow long segmented
// worms, modelled on Sticks (B2/S3456/C6): birth at 2, sometimes with 7 or 8,
// survival exactly 3456; every such rule kept long worms from sparse noise at
// 6 to 8 states (`minimumStateCount`). The rest are crawling crowds modelled
// on Worms (B25/S3467/C6) and Rake (B2678/S3467/C6): birth at 2 plus 5 or 6
// (sometimes both, or with 7 or 8), survival exactly 3, 4, 6, 7 (8 half the
// time). Any other survival change, births at 1, 3, or 4, or 2 without 5 or 6
// stop the crawl.
function createWormsRule() {
  if (rollChance(2 / 3)) {
    const extraBirth = Math.random();

    return {
      birth: [
        2,
        ...(extraBirth < 0.25 ? [7] : extraBirth < 0.5 ? [8] : []),
      ] as RuleNeighborCount[],
      survival: [3, 4, 5, 6] as RuleNeighborCount[],
    };
  }

  const core = rollChance(0.5) ? 5 : 6;

  return {
    birth: dedupeSortCounts([
      2,
      core,
      ...(rollChance(0.3) ? [core === 5 ? 6 : 5] : []),
      ...(rollChance(0.35) ? [7] : []),
      ...(rollChance(0.3) ? [8] : []),
    ] as RuleNeighborCount[]),
    survival: [
      3, 4, 6, 7,
      ...(rollChance(0.5) ? [8] : []),
    ] as RuleNeighborCount[],
  };
}

// Walled cells in Moore 8 (microbe survey), modelled on Walled Cities
// (B45678/S2345) and Lava (B45678/S12345/C8): birth at 4 and 5 (4 alone
// always died), sometimes 6, 7, or 8; survival at 2 to 5, sometimes 0, 1, 6,
// or 8, and rarely 7, which merged cells into one mass about half the time.
// From sparse clusters 81% of rolls kept separate cells with busy insides.
function createMicrobesRule() {
  return {
    birth: [4, 5, ...[6, 7, 8].filter(() => rollChance(0.5))] as RuleNeighborCount[],
    survival: dedupeSortCounts([
      2, 3, 4, 5,
      ...[0, 1, 6, 8].filter(() => rollChance(0.4)),
      ...(rollChance(0.15) ? [7] : []),
    ] as RuleNeighborCount[]),
  };
}

// Excitable media in Moore 8 (the Waves focus's only neighbourhood),
// modelled on Spirals and Xtasy: births at 2 neighbours plus a few of 3 to
// 6, and survival at 1, often with 4 (and 5, 6). Cells die almost at once, so
// live fronts sweep the grid trailing refractory bands as rings and spirals.
// Births without 2, or survival without 1, seldom wave.
function createWavesRule() {
  const survivalRoll = Math.random();

  return {
    birth: dedupeSortCounts([
      2,
      ...([[3, 0.5], [4, 0.3], [5, 0.3], [6, 0.2]] as const)
        .filter(([, chance]) => rollChance(chance))
        .map(([count]) => count),
    ] as RuleNeighborCount[]),
    survival: (survivalRoll < 0.2
      ? [1]
      : survivalRoll < 0.7 ? [1, 4] : [1, 4, 5, 6]) as RuleNeighborCount[],
  };
}

// Symmetric pictures grown from a tiny centred seed, in three Moore 8
// families found by a rule-space search (geometric survey): about one random
// Moore 8 rule in ten grows one. All need 3+ states except carpets, so
// Geometric rolls Generations rules only.
// - Octagons (55%): B34 plus some of 5, 7, 8 and S1234 plus some higher
//   counts, never 6 and 7 together; octagons and stars of stripes, about half
//   a cell per step. 9+ states grew 99% of the time, 3-8 states 79%.
// - Diamonds (25%): B23 plus some of 4, 7, 8 and S1234 plus some of 0, 6, 7,
//   8; diamonds a cell per step. Survival at 5 fills the grid with plain
//   stripes, and birth at 5 churns. The least reliable family (about two in
//   three at full size).
// - Carpets (20%): B1 (usually with 2, 7, or 8) and S123 plus any; H-tree
//   carpets that fill the grid and freeze. B12 grows labyrinth carpets and
//   B1 alone near-identical ones, so B1 alone is the rarest.
// Birth at 6, or 6 and 7 together in octagon survival, mostly churn into
// symmetric noise. Diamonds and octagons die from a single cell
// (Geometric's seeds).
function createGeometricRule() {
  const familyRoll = Math.random();

  if (familyRoll < 0.2) {
    const extraRoll = Math.random();
    const extraBirths = extraRoll < 0.5
      ? [2]
      : extraRoll < 0.65 ? [7] : extraRoll < 0.75 ? [8] : [];

    return {
      birth: [1, ...extraBirths] as RuleNeighborCount[],
      survival: [
        ...[0].filter(() => rollChance(0.5)),
        1, 2, 3,
        ...[4, 5, 6, 7, 8].filter(() => rollChance(0.5)),
      ] as RuleNeighborCount[],
    };
  }

  if (familyRoll < 0.45) {
    return {
      birth: [
        2, 3,
        ...[4, 7, 8].filter(() => rollChance(0.25)),
      ] as RuleNeighborCount[],
      survival: [
        ...[0].filter(() => rollChance(0.5)),
        1, 2, 3, 4,
        ...[6, 7].filter(() => rollChance(0.5)),
        ...[8].filter(() => rollChance(0.25)),
      ] as RuleNeighborCount[],
    };
  }

  const survival = [
    ...[0].filter(() => rollChance(0.5)),
    1, 2, 3, 4,
    ...[5, 6, 7].filter(() => rollChance(0.5)),
    ...[8].filter(() => rollChance(0.3)),
  ];
  const dropped = rollChance(0.5) ? 6 : 7;

  return {
    birth: [
      3, 4,
      ...[5, 7, 8].filter(() => rollChance(0.25)),
    ] as RuleNeighborCount[],
    survival: (survival.includes(6) && survival.includes(7)
      ? survival.filter((count) => count !== dropped)
      : survival) as RuleNeighborCount[],
  };
}

// No shaping toward any look: each birth (1 to N) and survival (0 to N)
// count is on independently, at one density per rule between 0.2 and 0.5.
// Birth 0 is left out because it fills empty space every step. Most rules
// churn or settle into ash; Random and the Forms use it to explore.
function createUnshapedRule(context: NativeRuleContext) {
  const maxCount = context.maxNeighborCount;
  const density = randomFloat(0.2, 0.5);
  const birth = rangeCounts(1, maxCount).filter(() => rollChance(density));

  return {
    birth: birth.length > 0
      ? birth
      : [randomInteger(1, maxCount) as RuleNeighborCount],
    survival: rangeCounts(0, maxCount).filter(() => rollChance(density)),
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

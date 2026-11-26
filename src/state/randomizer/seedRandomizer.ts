import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import {
  createRandomizedSeedSettings,
  type SeedRandomizerTarget,
} from '../../simulation/seeding/seedPresetRandomizer';
import { getSeedPattern } from '../../simulation/seeding/seedPatterns';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import {
  clampSeedRegion,
  createFullSeedRegion,
} from '../../simulation/seeding/seedRegion';
import { resolveConfiguredSeedLineageEncoding } from '../../simulation/seeding/seedLineages';
import type { SeedAgeStampMode } from '../../constants/seedOptions';
import type {
  SeedPreset,
  SeedRegion,
  SeedSettings,
} from '../../simulation/seeding/seedTypes';
import {
  pickWeightedKey,
  randomFloat,
  rollChance,
  type Weights,
} from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
  SeedLockBehavior,
} from './randomizerTypes';

// Seeds that grow irregular corridors under maze rules. Straight lines,
// rectangles, and fine lattices print regular stripes or grids instead.
const MAZE_SEED_PRESET_IDS = new Set([
  'sparse-random',
  'balanced-random',
  'dense-random',
  'soft-clusters',
  'large-islands',
  'cloud-gaps',
  'block-mesh',
  'large-tiles',
  'diamond-frame',
  'ellipse-frame',
  'filled-ellipse',
  'bullseye',
  'starburst',
  'spiral',
  'counter-spiral',
  'pinwheel',
  'single-coil',
  'twin-spiral',
  'broad-spokes',
  'broad-spiral',
]);
const MAZE_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  MAZE_SEED_PRESET_IDS.has(preset.id),
);

// Maze seeds a preset often stalls on (Maze seed survey: 1,440 runs, every
// maze preset from every Maze seed); every other pair grew 92-100% of the
// time. Maze grew from diamond frames 67% of the time; B2/S2345 from large
// tiles 58% and from block meshes 83%.
const MAZE_SEED_EXCLUSIONS_BY_RULE: Readonly<Record<string, ReadonlySet<string>>> = {
  maze: new Set(['diamond-frame']),
  'b2-s2345': new Set(['large-tiles', 'block-mesh']),
};

// Boxy line grids, ellipse outlines, and diamond outlines leave orthogonal
// bars and pads on a wave board under Circuit rules. Filled shapes, tiles,
// rectangles, and single lines often flood the grid with one solid block.
const CIRCUIT_SEED_PRESET_IDS = new Set([
  'open-mesh',
  'wide-mesh',
  'tall-mesh',
  'fine-mesh',
  'diagonal-bands',
  'ellipse-frame',
  'bullseye',
  'diamond-frame',
  'nested-diamonds',
]);
const CIRCUIT_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  CIRCUIT_SEED_PRESET_IDS.has(preset.id),
);

// Trail-drawn rules need moving shapes to spread from fine noise; clustered
// noise (soft clusters, islands, cloud gaps) often stalls generated rules.
const TRACES_SEED_PRESET_IDS = new Set([
  'sparse-random',
  'balanced-random',
  'dense-random',
]);
const TRACES_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  TRACES_SEED_PRESET_IDS.has(preset.id),
);

// Domain rules treat live and dead alike, so the seed's balance decides the
// territories. Clustered noise near half keeps that balance; fine noise away
// from 50%, a seed box ringed by dead cells, or the usual density jitter
// lets one side take the grid. Domains seeds are full-grid and unmutated.
const DOMAINS_SEED_PRESET_IDS = new Set([
  'soft-clusters',
  'large-islands',
]);
const DOMAINS_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  DOMAINS_SEED_PRESET_IDS.has(preset.id),
);

// Ordered, geometric seeds: bars, rectangles, single lines, starbursts,
// spokes, and lattices. Rules stay open, so results vary widely.
const STRUCTURED_SEED_PRESET_IDS = new Set([
  'horizontal-bars',
  'nested-rectangles',
  'rectangle-frame',
  'single-horizontal',
  'single-vertical',
  'vertical-bars',
  'starburst',
  'broad-spokes',
]);
const STRUCTURED_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  STRUCTURED_SEED_PRESET_IDS.has(preset.id)
  || (preset.patternId === 'lattice' && preset.id !== 'offset-cross'),
);

// Shapes that stay mirror-symmetric about the grid centre at every grid size
// and with parameter mutation; outer-totalistic rules keep that symmetry.
// Bars, lattices, crosses, and spokes are symmetric only on even or only on
// odd grids, spirals never, and a smaller box can miss the centre. A filled
// rectangle overcrowds and dies under most rules, so it is left out.
const KALEIDOSCOPE_SEED_PRESET_IDS = new Set([
  'rectangle-frame',
  'nested-rectangles',
  'diamond-frame',
  'filled-diamond',
  'nested-diamonds',
  'ellipse-frame',
  'filled-ellipse',
  'bullseye',
]);
const KALEIDOSCOPE_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  KALEIDOSCOPE_SEED_PRESET_IDS.has(preset.id),
);

// Soft, clustered noise: blobs, islands, and cloud gaps instead of grain or
// geometry. Rules stay open, so results vary widely.
const ORGANIC_SEED_PRESET_IDS = new Set([
  'soft-clusters',
  'large-islands',
  'cloud-gaps',
]);
const ORGANIC_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  ORGANIC_SEED_PRESET_IDS.has(preset.id),
);

// Wave fronts start from broken edges: noise, clustered noise, and spiral
// shapes. Straight edges and filled boxes send flat fronts that meet and
// cancel, so the grid often dies.
const WAVES_SEED_PRESET_IDS = new Set([
  'sparse-random',
  'balanced-random',
  'dense-random',
  'soft-clusters',
  'large-islands',
  'spiral',
  'counter-spiral',
  'single-coil',
  'twin-spiral',
  'broad-spiral',
  'pinwheel',
  'bullseye',
]);
const WAVES_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  WAVES_SEED_PRESET_IDS.has(preset.id),
);

// Compact presets that read as one starting point inside a small region. Only
// rules that birth from one neighbour grow from all of them.
const BLOOM_SEED_PRESET_IDS = new Set([
  'balanced-random',
  'dense-random',
  'soft-clusters',
  'bullseye',
  'diamond-frame',
  'filled-diamond',
  'filled-ellipse',
  'filled-rectangle',
  'pinwheel',
  'starburst',
  'center-cross',
]);
const BLOOM_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  BLOOM_SEED_PRESET_IDS.has(preset.id),
);
const POINT_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  preset.id === 'filled-rectangle',
);

// Blooms that birth from three neighbours (the Life without Death family,
// Coagulations, Coral, Bugs, Slow Blob) keep growing from noise-like seeds;
// bullseyes, frames, filled shapes, starbursts, and crosses mostly stall
// within a few cells, frozen or flickering (Bloom survey: 1,452 full-grid
// runs).
const BLOOM_GROWTH_SEED_PRESET_IDS = new Set([
  'balanced-random',
  'dense-random',
  'soft-clusters',
  'pinwheel',
]);
const BLOOM_GROWTH_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  BLOOM_GROWTH_SEED_PRESET_IDS.has(preset.id),
);

// Presets that need denser starts than the growth seeds: Coral and Bugs
// stall on balanced noise about half the time, and grow from dense noise or
// clusters.
const BLOOM_SEED_PRESET_IDS_BY_RULE: Readonly<Record<string, readonly string[]>> = {
  bugs: ['dense-random', 'soft-clusters'],
  coral: ['dense-random', 'soft-clusters'],
};

// Global and section seed rolls pick their preset pool from the Focus.
export function createFocusSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
): Partial<InstrumentState> {
  switch (focus) {
    case 'random':
      return createRandomSeedPatch(state, locks);
    case 'structured':
      return createPresetPoolSeedPatch(state, locks, STRUCTURED_SEED_PRESETS);
    case 'kaleidoscope':
      return createPresetPoolSeedPatch(state, locks, KALEIDOSCOPE_SEED_PRESETS, {
        ageStampWeights: RANDOMIZER_CONFIG['2d'].seed.kaleidoscope.ageStampWeights,
        region: createFullSeedRegion(state.gridMetrics),
      });
    case 'organic':
      return createPresetPoolSeedPatch(state, locks, ORGANIC_SEED_PRESETS);
    case 'maze':
      return createMazeSeedPatch(state, locks);
    case 'bloom':
      return createBloomSeedPatch(state, locks);
    case 'circuit':
      return createPresetPoolSeedPatch(state, locks, CIRCUIT_SEED_PRESETS);
    case 'traces':
      return createPresetPoolSeedPatch(state, locks, TRACES_SEED_PRESETS);
    case 'domains':
      return createPresetPoolSeedPatch(state, locks, DOMAINS_SEED_PRESETS, {
        mutationChance: 0,
        region: createFullSeedRegion(state.gridMetrics),
      });
    case 'waves':
      return createPresetPoolSeedPatch(state, locks, WAVES_SEED_PRESETS);
  }
}

function createRandomSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  return createPresetPoolSeedPatch(state, locks, SEED_PRESETS);
}

export function createLockedSeedPatch(
  state: InstrumentState,
  seedLockBehavior: SeedLockBehavior,
): Partial<InstrumentState> {
  return seedLockBehavior === 'reapply'
    ? createCurrentSeedReapplyPatch(state)
    : {};
}

// Some rolls grow the maze from a small box anywhere on the grid, filled
// with Bloom's growth seeds; the rest use Maze's own seeds. Rolls read the
// rule they just rolled; Seed rolls read the current one.
function createMazeSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  if (rollChance(RANDOMIZER_CONFIG['2d'].seed.maze.smallSeedChance)) {
    return createPresetPoolSeedPatch(state, locks, BLOOM_GROWTH_SEED_PRESETS, {
      region: createMazeSmallSeedRegion(state.gridMetrics),
    });
  }

  const excluded = state.rulePresetSource
    ? MAZE_SEED_EXCLUSIONS_BY_RULE[state.rulePresetSource.id]
    : undefined;

  return createPresetPoolSeedPatch(
    state,
    locks,
    excluded
      ? MAZE_SEED_PRESETS.filter((preset) => !excluded.has(preset.id))
      : MAZE_SEED_PRESETS,
  );
}

// Bloom grows from one small centred patch, or from a single cell when every
// active rule can birth from one neighbour. Rolls read the rule they just
// rolled; Seed rolls read the current one.
function createBloomSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const birthsFromOne = activeRulesBirthFromOneNeighbor(state);
  const pointSeed = !locks.seedMode
    && !locks.seedRegion
    && !state.seedInverted
    && birthsFromOne
    && rollChance(RANDOMIZER_CONFIG['2d'].seed.bloom.pointSeedChance);

  return createPresetPoolSeedPatch(
    state,
    locks,
    pointSeed ? POINT_SEED_PRESETS : selectBloomSeedPresets(state, birthsFromOne),
    { region: createBloomSeedRegion(state.gridMetrics, pointSeed) },
  );
}

// Rules that birth from one neighbour grow from any compact shape; others
// take the growth seeds, or their preset's own denser list (Region A's rule).
function selectBloomSeedPresets(
  state: InstrumentState,
  birthsFromOne: boolean,
) {
  if (birthsFromOne) {
    return BLOOM_SEED_PRESETS;
  }

  const ruleSeedIds = state.rulePresetSource
    ? BLOOM_SEED_PRESET_IDS_BY_RULE[state.rulePresetSource.id]
    : undefined;

  return ruleSeedIds
    ? SEED_PRESETS.filter((preset) => ruleSeedIds.includes(preset.id))
    : BLOOM_GROWTH_SEED_PRESETS;
}

// A locked region keeps the current one over the focus's region; an omitted
// mutation chance or age-stamp mix uses the configured one.
function createPresetPoolSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  presets: readonly SeedPreset[],
  options: {
    ageStampWeights?: Weights<SeedAgeStampMode>;
    mutationChance?: number;
    region?: SeedRegion;
  } = {},
): Partial<InstrumentState> {
  const retainedModePatch = resolveRetainedSeedModePatch(state, locks);

  if (retainedModePatch) {
    return retainedModePatch;
  }

  const target = resolveSeedRandomizerTarget(state, locks);
  const seedSettings = createRandomizedSeedSettings({
    ageStampMode: resolveRandomSeedAgeStampMode(
      state,
      locks,
      options.ageStampWeights,
    ),
    gridMetrics: state.gridMetrics,
    inverted: state.seedInverted,
    mutationChance: options.mutationChance,
    region: locks.seedRegion ? state.seedRegion : options.region,
    // A locked seed mode keeps its whole pattern family, not the focus subset.
    presets: target ? SEED_PRESETS : presets,
    target,
  });

  return {
    lineageEncoding: 'indexed',
    seedApplyToken: state.seedApplyToken + 1,
    ...createSeedStatePatch(seedSettings),
  };
}

function createBloomSeedRegion(
  gridMetrics: GridMetrics,
  pointSeed: boolean,
): SeedRegion {
  return clampSeedRegion(
    pointSeed
      ? { height: 1, width: 1, xOffset: 0, yOffset: 0 }
      : { ...createSmallSeedBox(gridMetrics), xOffset: 0, yOffset: 0 },
    gridMetrics,
  );
}

// Maze's small box sits on the centre on `smallSeedCentredChance` of rolls
// and otherwise anywhere within `smallSeedOffsetRange` of the free space
// around it: a maze is not a bloom, so it need not be centred.
function createMazeSmallSeedRegion(gridMetrics: GridMetrics): SeedRegion {
  const { height, width } = createSmallSeedBox(gridMetrics);
  const {
    smallSeedCentredChance,
    smallSeedOffsetRange,
  } = RANDOMIZER_CONFIG['2d'].seed.maze;
  const range = rollChance(smallSeedCentredChance) ? 0 : smallSeedOffsetRange;
  const createOffset = (gridSize: number, size: number) => Math.round(
    randomFloat(-1, 1) * range * Math.max(gridSize - size, 0) / 2,
  );

  return clampSeedRegion(
    {
      height,
      width,
      xOffset: createOffset(gridMetrics.columns, width),
      yOffset: createOffset(gridMetrics.rows, height),
    },
    gridMetrics,
  );
}

// Bloom's small box (`seed.bloom`), wide or tall.
function createSmallSeedBox(gridMetrics: GridMetrics) {
  const {
    minimumRegionSide,
    regionAspectRange,
    regionSideRange,
  } = RANDOMIZER_CONFIG['2d'].seed.bloom;
  const shorterSide = Math.max(
    1,
    Math.min(gridMetrics.columns, gridMetrics.rows),
  );
  const side = Math.max(
    minimumRegionSide,
    Math.round(shorterSide * randomFloat(...regionSideRange)),
  );
  // A box longer one way grows far more often than a square under rules
  // that birth from three neighbours (Bloom survey).
  const longSide = Math.round(side * randomFloat(...regionAspectRange));
  const wide = rollChance(0.5);

  return {
    height: wide ? side : longSide,
    width: wide ? longSide : side,
  };
}

function activeRulesBirthFromOneNeighbor(state: InstrumentState) {
  const births: readonly (readonly number[])[] = state.ruleSplit.enabled
    ? [state.rule.birth, state.ruleSplit.secondaryRule.birth]
    : [state.rule.birth];

  return births.every((birth) => birth.includes(1));
}

function resolveRandomSeedAgeStampMode(
  state: InstrumentState,
  locks: RandomizerLocks,
  weights?: Weights<SeedAgeStampMode>,
) {
  return locks.seedAgeStamp
    ? state.seedAgeStampMode
    : pickRandomSeedAgeStampMode(weights);
}

function resolveSeedRandomizerTarget(
  state: InstrumentState,
  locks: RandomizerLocks,
): SeedRandomizerTarget | undefined {
  if (!locks.seedMode) {
    return undefined;
  }

  const target: SeedRandomizerTarget = {
    patternId: state.seedPatternId,
  };
  const variantParameterId = getSeedPattern(
    state.seedPatternId,
  ).variantParameterId;

  if (locks.seedVariant && variantParameterId) {
    target.variant = String(state.seedParameters[variantParameterId]);
  }

  return target;
}

function createSeedStatePatch(settings: SeedSettings) {
  return {
    seedModeId: settings.patternId,
    seedAgeStampMode: settings.ageStampMode,
    seedInverted: settings.inverted,
    seedPatternId: settings.patternId,
    seedRegion: settings.region,
    seedParameters: settings.parameters,
    seedValue: settings.seedValue,
  };
}

function createCurrentSeedReapplyPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  const lineageEncoding = resolveConfiguredSeedLineageEncoding({
    imageAvailable: Boolean(state.imageSeedAsset),
    imageInterpretation: state.imageSeedInterpretation,
    modeId: state.seedModeId,
  });

  return {
    ...(lineageEncoding ? { lineageEncoding } : {}),
    seedApplyToken: state.seedApplyToken + 1,
  };
}

function createFixedSeedRandomizerPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  return {
    ...createCurrentSeedReapplyPatch(state),
    seedAgeStampMode: resolveRandomSeedAgeStampMode(state, locks),
  };
}

function resolveRetainedSeedModePatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> | null {
  if (!locks.seedMode) {
    return null;
  }

  if (state.seedModeId === 'image') {
    return createCurrentSeedReapplyPatch(state);
  }

  if (state.seedModeId === 'fixed') {
    return createFixedSeedRandomizerPatch(state, locks);
  }

  return null;
}

function pickRandomSeedAgeStampMode(
  weights: Weights<SeedAgeStampMode> = RANDOMIZER_CONFIG['2d'].seed.ageStampWeights,
) {
  return pickWeightedKey(weights);
}

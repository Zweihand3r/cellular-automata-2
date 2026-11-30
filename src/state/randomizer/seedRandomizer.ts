import {
  RANDOMIZER_CONFIG,
  type IslandsShapeKind,
  type GeometricOutlineShape,
  type GeometricRuleSeeds,
  type GeometricSeedKind,
  type OrganicMicrobeSeed,
  type RuleNoiseSeed,
  type StructuredSeedKind,
} from '../../constants/randomizerConfig';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import {
  createRandomizedSeedSettings,
  type SeedRandomizerTarget,
} from '../../simulation/seeding/seedPresetRandomizer';
import { rollSeedAgeStampRamp } from '../../simulation/seeding/seedAgeStampRandomizer';
import { getSeedPattern } from '../../simulation/seeding/seedPatterns';
import { createSeedValue } from '../../simulation/seeding/seedRandom';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import {
  clampSeedRegion,
  createFullSeedRegion,
  createRandomSeedRegion,
} from '../../simulation/seeding/seedRegion';
import {
  getActiveRuleNeighborCount,
  getRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import { resolveConfiguredSeedLineageEncoding } from '../../simulation/seeding/seedLineages';
import {
  DEFAULT_SEED_AGE_STAMP_RAMP,
  type SeedAgeStampMode,
} from '../../constants/seedOptions';
import type {
  SeedParameterValues,
  SeedPreset,
  SeedRegion,
  SeedSettings,
} from '../../simulation/seeding/seedTypes';
import {
  choose,
  pickWeightedKey,
  randomFloat,
  randomInteger,
  rollChance,
  type Weights,
} from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';
import { hasCoronaBoilingRule } from './coronaLook';
import { findCrackCell } from '../../simulation/rules/ruleSplitCracks';
import { inferRegionPairing } from './regionPairings';
import { getSpecimen, type SpecimenId } from '../../constants/specimens';
import { chooseSpecimen, stageSpecimen } from './specimenRandomizer';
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
// Structured presets for Moore 8 rules without birth at 3, which grow only
// from line ends: shapes and spokes (Structured seed survey).
const STRUCTURED_SHAPE_SEED_PRESETS = STRUCTURED_SEED_PRESETS.filter((preset) =>
  preset.patternId === 'shape' || preset.patternId === 'spokes',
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
// On the full grid the rectangle frame lies along the grid edge, so a rule
// that starves on lines barely changes it (Kaleidoscope blend survey).
const KALEIDOSCOPE_LINE_STARVED_SEED_PRESETS = KALEIDOSCOPE_SEED_PRESETS.filter(
  (preset) => preset.id !== 'rectangle-frame',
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
// Cloud gaps start with too little land for domain rules, which lose it to
// the dead grid edge within about 1,000 steps (Organic blend survey).
const ORGANIC_DOMAIN_SEED_PRESETS = ORGANIC_SEED_PRESETS.filter(
  (preset) => preset.id !== 'cloud-gaps',
);
// Organic's shaped seeds (`seed.organic.shapedSeedChance`): warped shapes
// and contours. Domain rules keep only the broad ones (Blob, Wavy Spiral,
// Terraces): they smoothed Tree Rings' and Membrane's thin lines away within
// 1,000 steps, and Contour Bands' default left too little land under Day &
// Night and Holstein (Warp and Contours survey).
const ORGANIC_SHAPED_SEED_PRESET_IDS = new Set([
  'blob',
  'tree-rings',
  'membrane',
  'wavy-spiral',
  'contour-bands',
  'terraces',
]);
const ORGANIC_SHAPED_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  ORGANIC_SHAPED_SEED_PRESET_IDS.has(preset.id),
);
const ORGANIC_DOMAIN_SHAPED_SEED_PRESET_IDS = new Set(['blob', 'wavy-spiral', 'terraces']);
const ORGANIC_DOMAIN_SHAPED_SEED_PRESETS = ORGANIC_SHAPED_SEED_PRESETS.filter(
  (preset) => ORGANIC_DOMAIN_SHAPED_SEED_PRESET_IDS.has(preset.id),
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
  // Warped and contour seeds kept waving under every Waves preset (Warp and
  // Contours survey: 15 of 15 runs, against 9 for the plain bullseye).
  'tree-rings',
  'wavy-spiral',
  'tendrils',
  'contour-lines',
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

// Geometric's tiny centred shapes, filled or outlined.
const GEOMETRIC_SEED_PRESET_IDS = new Set([
  'filled-rectangle',
  'rectangle-frame',
  'filled-diamond',
  'diamond-frame',
  'filled-ellipse',
  'ellipse-frame',
]);
const GEOMETRIC_SEED_PRESETS = SEED_PRESETS.filter((preset) =>
  GEOMETRIC_SEED_PRESET_IDS.has(preset.id),
);

// Gnarl only flickers around a single cell (geometric survey).
const GEOMETRIC_NO_POINT_RULE_IDS = new Set(['gnarl']);

// Geometric's large seeds, 1 cell thick (geometric large-seed survey).
// Ellipse outlines read as rings rather than a picture grown from the
// centre, so they are left to other focuses. A straight line gives the cells
// beside it 3 Moore 8 neighbours, so a rule without birth at 3 grows only
// outward from a rectangle outline's corners and leaves it empty inside;
// those rules take diamonds.
const GEOMETRIC_OUTLINE_PRESETS: Readonly<Record<GeometricOutlineShape, SeedPreset>> = {
  diamond: findSeedPreset('diamond-frame'),
  rectangle: findSeedPreset('rectangle-frame'),
};
const NESTED_RECTANGLES_PRESET = findSeedPreset('nested-rectangles');
const OPEN_MESH_PRESET = findSeedPreset('open-mesh');
const CENTER_CROSS_PRESET = findSeedPreset('center-cross');
const BAR_PRESETS = {
  horizontal: findSeedPreset('horizontal-bars'),
  vertical: findSeedPreset('vertical-bars'),
};
const SINGLE_LINE_PRESETS = {
  horizontal: findSeedPreset('single-horizontal'),
  vertical: findSeedPreset('single-vertical'),
};

// Bases for Structured's varied seeds.
const STRUCTURED_OUTLINE_PRESETS = [
  findSeedPreset('rectangle-frame'),
  findSeedPreset('diamond-frame'),
  findSeedPreset('ellipse-frame'),
];
const NESTED_DIAMONDS_PRESET = findSeedPreset('nested-diamonds');
const CHECKER_BLOCKS_PRESET = findSeedPreset('checker-blocks');

// Bases for Islands', Worms', Microbes', and Organic's microbe seeds.
const SOFT_CLUSTERS_PRESET = findSeedPreset('soft-clusters');
const SPARSE_RANDOM_PRESET = findSeedPreset('sparse-random');
const TERRACES_PRESET = findSeedPreset('terraces');
const CONTOUR_BANDS_PRESET = findSeedPreset('contour-bands');
const BULLSEYE_PRESET = findSeedPreset('bullseye');

type GeometricSeed = { presets: readonly SeedPreset[]; region: SeedRegion };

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

// Global and section seed rolls pick their preset pool from the Focus. A
// full Specimens roll passes the specimen it chose; a Seed roll picks one.
export function createFocusSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
  specimenId?: SpecimenId,
): Partial<InstrumentState> {
  switch (focus) {
    case 'random':
      return createRandomSeedPatch(state, locks);
    case 'structured':
      return createStructuredSeedPatch(state, locks);
    case 'kaleidoscope':
      return createKaleidoscopeSeedPatch(state, locks);
    case 'organic':
      return createOrganicSeedPatch(state, locks);
    case 'maze':
      return createMazeSeedPatch(state, locks);
    case 'bloom':
      return createBloomSeedPatch(state, locks);
    case 'circuit':
      return createPresetPoolSeedPatch(state, locks, CIRCUIT_SEED_PRESETS);
    case 'traces':
      return createPresetPoolSeedPatch(state, locks, TRACES_SEED_PRESETS);
    case 'islands':
      return createIslandsSeedPatch(state, locks);
    case 'waves':
      return createPresetPoolSeedPatch(state, locks, WAVES_SEED_PRESETS);
    case 'geometric':
      return createGeometricSeedPatch(state, locks);
    case 'worms':
      return createWormsSeedPatch(state, locks);
    case 'microbes':
      return createRuleNoiseSeedPatch(
        state,
        locks,
        RANDOMIZER_CONFIG['2d'].seed.microbes.ruleSeeds,
        RANDOMIZER_CONFIG['2d'].seed.microbes.proceduralSeed,
      );
    case 'regions':
      return createRegionPairingSeedPatch(state, locks);
    case 'specimens':
      return createSpecimenSeedPatch(state, locks, specimenId);
  }
}

// A specimen staged for the grid (specimenRandomizer.ts): the full roll's,
// or for a Seed roll one on the active rule. Rolls reach here only when one
// is possible (Specimens falls back to Random otherwise), so a locked seed
// mode keeps a fixed specimen as it is. The new seed value varies a random
// age stamp.
function createSpecimenSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  specimenId = chooseSpecimen(state, locks, 'seed'),
): Partial<InstrumentState> {
  const retainedModePatch = resolveRetainedSeedModePatch(state, locks);

  if (retainedModePatch) {
    return retainedModePatch;
  }

  if (specimenId === undefined) {
    return createRandomSeedPatch(state, locks);
  }

  const fixedSeedPattern = stageSpecimen(specimenId, state);

  if (!fixedSeedPattern) {
    return createRandomSeedPatch(state, locks);
  }

  return {
    fixedSeedPattern,
    lineageEncoding: 'indexed',
    seedAgeStampMode: resolveRandomSeedAgeStampMode(
      state,
      locks,
      getSpecimen(specimenId).ageStampWeights
        ?? RANDOMIZER_CONFIG['2d'].specimens.ageStampWeights,
    ),
    seedAgeStampRamp: resolveRandomSeedAgeStampRamp(state, locks),
    seedApplyToken: state.seedApplyToken + 1,
    seedModeId: 'fixed',
    seedValue: createSeedValue(),
  };
}

// Each Regions pairing seeds its own way: Corona its sun, Rivers a spring.
function createRegionPairingSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  switch (inferRegionPairing(state)) {
    case 'corona':
      return createCoronaSeedPatch(state, locks);
    case 'rivers':
      return createRiversSeedPatch(state, locks);
    // Coast: dense noise across the grid, from which the land fills in solid
    // and the sea settles into its waves.
    case 'coast':
      return createFullNoiseSeedPatch(
        state,
        locks,
        RANDOMIZER_CONFIG['2d'].regionPairing.coast.seedDensity,
      );
    case 'mandala':
      return createMandalaSeedPatch(state, locks);
    // Mirror: noise across the grid; Region B's opposite rule turns its
    // share into the negative by itself.
    case 'mirror':
      return createFullNoiseSeedPatch(
        state,
        locks,
        RANDOMIZER_CONFIG['2d'].regionPairing.mirror.seedDensity,
      );
  }
}

// Unmutated noise of this density across the whole grid.
function createFullNoiseSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  density: number,
): Partial<InstrumentState> {
  return createPresetPoolSeedPatch(
    state,
    locks,
    [withPresetParameters(findSeedPreset('dense-random'), () => ({ density }))],
    { mutationChance: 0, region: createFullSeedRegion(state.gridMetrics) },
  );
}

// Rivers' spring: a small noise box on a crack cell near a rolled point, from
// which the river fills its network in birth order. A locked seed box, or no
// crack wide enough, falls back to Bloom's small centred seed.
function createRiversSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const config = RANDOMIZER_CONFIG['2d'].regionPairing.rivers;
  const { selector } = state.ruleSplit;
  const cell = !locks.seedRegion
    && state.ruleSplit.enabled
    && selector.layout === 'cracks'
    ? findCrackCell(
        selector,
        state.gridMetrics,
        {
          x: randomFloat(...config.springTargetRange),
          y: randomFloat(...config.springTargetRange),
        },
        config.springDepth,
      )
    : undefined;

  if (!cell) {
    return createBloomSeedPatch(state, locks);
  }

  const size = randomInteger(...config.springSizeRange);
  const { columns, rows } = state.gridMetrics;
  // A region's offset moves its box from the centred position.
  const region = clampSeedRegion(
    {
      height: size,
      width: size,
      xOffset: cell.column - Math.floor(size / 2) - Math.floor((columns - size) / 2),
      yOffset: cell.row - Math.floor(size / 2) - Math.floor((rows - size) / 2),
    },
    state.gridMetrics,
  );

  return createPresetPoolSeedPatch(
    state,
    locks,
    [withPresetParameters(
      findSeedPreset('balanced-random'),
      () => ({ density: config.springDensity }),
    )],
    { mutationChance: 0, region },
  );
}

// Any seed that reaches into Corona's circle grows the sun. Some rolls start
// from Bloom's small centred patch, which fills the sun from within, and some
// from a filled circle the size of the sun (`seed.regions`), unmutated so it
// keeps the region's size. Under a Region B rule that keeps solid blocks,
// seeds stay inside the sun. Seeds read the rules and layout rolled just
// before them.
function createCoronaSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const config = RANDOMIZER_CONFIG['2d'].seed.regions;
  const confined = regionBKeepsSolidBlocks(state);
  const sunBox = locks.seedRegion ? undefined : createRegionASeedBox(state);

  // A boiling sun fills only from noise covering it, unmutated so it keeps
  // the box.
  if (sunBox && hasCoronaBoilingRule(state)) {
    const presetIds: readonly string[] = confined
      ? config.boilingSolidBlockSeedPresetIds
      : config.boilingSeedPresetIds;

    return createPresetPoolSeedPatch(
      state,
      locks,
      SEED_PRESETS.filter((preset) => presetIds.includes(preset.id)),
      { mutationChance: 0, region: sunBox },
    );
  }

  const kind = pickWeightedKey(
    confined ? { ...config.seedKindWeights, any: 0 } : config.seedKindWeights,
  );
  const { selector } = state.ruleSplit;

  if (kind === 'circle' && sunBox && hasRegionASeedBox(selector)) {
    const presetId = SUN_FILL_PRESET_IDS[selector.layout];

    return createPresetPoolSeedPatch(
      state,
      locks,
      SEED_PRESETS.filter((preset) => preset.id === presetId),
      {
        ageStampWeights: config.circleAgeStampWeights,
        mutationChance: 0,
        region: sunBox,
      },
    );
  }

  return kind === 'centred' || confined
    ? createBloomSeedPatch(state, locks)
    : createCoronaAnySeedPatch(state, locks);
}

// Any preset but those that miss the sun: the diagonal line, and a single
// outline whose box encloses the sun's.
function createCoronaAnySeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const config = RANDOMIZER_CONFIG['2d'].seed.regions;
  const skippedIds: readonly string[] = config.skippedPresetIds;
  const outlineIds: readonly string[] = config.outlinePresetIds;
  const region = clampSeedRegion(
    locks.seedRegion ? state.seedRegion : createRandomSeedRegion(state.gridMetrics),
    state.gridMetrics,
  );
  const sunBox = createRegionASeedBox(state);
  const enclosesSun = sunBox !== undefined
    && region.width > sunBox.width
    && region.height > sunBox.height;

  return createPresetPoolSeedPatch(
    state,
    locks,
    SEED_PRESETS.filter((preset) =>
      !skippedIds.includes(preset.id)
      && !(enclosesSun && outlineIds.includes(preset.id))),
    { region },
  );
}

// A solid block's cells have 5 to 8 neighbours, so a Region B rule surviving
// at all of `seed.regions.solidBlockSurvival` keeps any it is seeded with.
function regionBKeepsSolidBlocks(state: InstrumentState) {
  const survival: readonly number[] = state.ruleSplit.secondaryRule.survival;

  return state.ruleSplit.enabled
    && getRuleNeighborhoodId(state.ruleNeighborhoodMask) === 'moore8'
    && RANDOMIZER_CONFIG['2d'].seed.regions.solidBlockSurvival.every((count) =>
      survival.includes(count));
}

// The filled shape matching Region A: Corona's circle, or a rectangle or
// diamond under a locked area layout.
const SUN_FILL_PRESET_IDS = {
  ellipse: 'filled-ellipse',
  rectangle: 'filled-rectangle',
  diamond: 'filled-diamond',
} as const;

// The seed box covering an ellipse, rectangle, or diamond Region A layout,
// with each side keeping the grid's odd/even parity so a centred shape
// mirrors about the grid centre; undefined for other layouts or regions off.
function createRegionASeedBox(state: InstrumentState): SeedRegion | undefined {
  const { selector } = state.ruleSplit;

  if (!state.ruleSplit.enabled || !hasRegionASeedBox(selector)) {
    return undefined;
  }

  const { columns, rows } = state.gridMetrics;

  return clampSeedRegion(
    {
      height: matchGridParity(selector.height * rows, rows),
      width: matchGridParity(selector.width * columns, columns),
      xOffset: Math.round((selector.centerX - 0.5) * columns),
      yOffset: Math.round((selector.centerY - 0.5) * rows),
    },
    state.gridMetrics,
  );
}

// Area layouts, whose drawn shape has a box a seed can cover.
export function hasRegionASeedBox(
  selector: InstrumentState['ruleSplit']['selector'],
): selector is Extract<
  InstrumentState['ruleSplit']['selector'],
  { layout: 'ellipse' | 'rectangle' | 'diamond' }
> {
  return selector.kind === 'analytic'
    && (selector.layout === 'ellipse'
      || selector.layout === 'rectangle'
      || selector.layout === 'diamond');
}

function matchGridParity(size: number, gridSize: number) {
  const rounded = Math.max(1, Math.round(size));

  return Math.min(gridSize, rounded + ((gridSize - rounded) % 2));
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

// Kaleidoscope seeds the full grid or, on `boxSeedChance` of rolls, a centred
// box. A locked region keeps the current one. Rolls read the rule they just
// rolled; Seed rolls read the current one.
function createKaleidoscopeSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const config = RANDOMIZER_CONFIG['2d'].seed.kaleidoscope;
  // Clamped so a kept region's zero size reads as the full grid.
  const region = clampSeedRegion(
    locks.seedRegion
      ? state.seedRegion
      : rollChance(config.boxSeedChance)
        ? createCenteredSeedBox(state.gridMetrics, randomFloat(...config.boxScaleRange))
        : createFullSeedRegion(state.gridMetrics),
    state.gridMetrics,
  );
  const fullGrid = region.width >= state.gridMetrics.columns
    && region.height >= state.gridMetrics.rows;

  return createPresetPoolSeedPatch(
    state,
    locks,
    fullGrid && activeRuleStarvesOnLines(state)
      ? KALEIDOSCOPE_LINE_STARVED_SEED_PRESETS
      : KALEIDOSCOPE_SEED_PRESETS,
    { ageStampWeights: config.ageStampWeights, region },
  );
}

// A centred box mirrors about the grid centre only when each side has the
// grid's odd/even parity, so the margins on either side match.
function createCenteredSeedBox(
  gridMetrics: GridMetrics,
  scale: number,
): SeedRegion {
  return clampSeedRegion(
    {
      height: matchGridParity(gridMetrics.rows * scale, gridMetrics.rows),
      width: matchGridParity(gridMetrics.columns * scale, gridMetrics.columns),
      xOffset: 0,
      yOffset: 0,
    },
    gridMetrics,
  );
}

// Islands: SediMental (`seed.islands.smallIslandRuleIds`, read from Region
// A's preset) grows small islands from sparse noise; domain rules treat land
// and sea alike and coarsen land into a few large islands. The dead grid edge
// slowly eats land: half their noise rolls are archipelagos, coarse noise
// with a little under half land that holds separate islands for a few
// thousand steps, and half are continents with more land than sea. Fine
// noise merges into one blob, so both start coarse.
// Some take rings, nested rectangles, or a checkerboard, by preset
// (`seed.islands.ruleShapeKinds`). Seeds fill the grid without mutation: a
// box ringed by sea or density jitter lets one side win.
function createIslandsSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const config = RANDOMIZER_CONFIG['2d'].seed.islands;
  const smallIslandRuleIds: readonly string[] = config.smallIslandRuleIds;
  const ruleShapeKinds: Readonly<Record<string, readonly IslandsShapeKind[] | undefined>> =
    config.ruleShapeKinds;
  const presetId = state.rulePresetSource?.id ?? '';
  const shapeKinds = (Object.hasOwn(ruleShapeKinds, presetId)
    ? ruleShapeKinds[presetId]
    : undefined) ?? config.shapeKinds;
  const largeScaleMax = Math.max(
    config.largeScaleMin,
    Math.round(getShorterSide(state.gridMetrics) * config.largeScaleShareMax),
  );
  const preset = smallIslandRuleIds.includes(presetId)
    ? createIslandsNoisePreset(state, config.smallDensityRange, config.smallScaleRange)
    : rollChance(config.shapeChance)
      ? createIslandsShapePreset(shapeKinds)
      : rollChance(config.contourChance)
        ? createIslandsContourPreset(state)
        : rollChance(config.sparseIslandChance)
          ? createIslandsNoisePreset(state, config.sparseDensityRange, config.sparseScaleRange)
          : createIslandsNoisePreset(
              state,
              config.largeDensityRange,
              [config.largeScaleMin, largeScaleMax],
            );

  return createPresetPoolSeedPatch(state, locks, [preset], {
    ageStampWeights: config.ageStamp.weights,
    mutationChance: 0,
    region: createFullSeedRegion(state.gridMetrics),
  });
}

const ORGANIC_AGE_STAMP_WEIGHTS = RANDOMIZER_CONFIG['2d'].seed.organic.ageStamp.weights;

// Organic seeds clustered noise. Domain rules leave out Cloud Gaps, and the
// microbe presets Organic shares take their own seeds (`seed.organic`).
function createOrganicSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const microbeSeeds: Readonly<Record<string, OrganicMicrobeSeed | undefined>> =
    RANDOMIZER_CONFIG['2d'].seed.organic.microbeSeeds;
  const presetId = state.rulePresetSource?.id ?? '';
  const microbeSeed = Object.hasOwn(microbeSeeds, presetId)
    ? microbeSeeds[presetId]
    : undefined;

  if (microbeSeed) {
    return createOrganicMicrobeSeedPatch(state, locks, microbeSeed);
  }

  const domainRules = activeRulesSwapLiveAndDead(state);
  const shaped = rollChance(RANDOMIZER_CONFIG['2d'].seed.organic.shapedSeedChance);

  return createPresetPoolSeedPatch(
    state,
    locks,
    shaped
      ? (domainRules ? ORGANIC_DOMAIN_SHAPED_SEED_PRESETS : ORGANIC_SHAPED_SEED_PRESETS)
      : (domainRules ? ORGANIC_DOMAIN_SEED_PRESETS : ORGANIC_SEED_PRESETS),
    { ageStampWeights: ORGANIC_AGE_STAMP_WEIGHTS },
  );
}

// A microbe preset under Organic: one of Organic's clustered presets on the
// full grid, or one specimen in a small centred box, without mutation, which
// could take the density where the rule floods or dies. An inverted seed
// flips the density, so the live share holds.
function createOrganicMicrobeSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  seed: OrganicMicrobeSeed,
): Partial<InstrumentState> {
  const flip = (density: number) => (state.seedInverted ? 100 - density : density);

  if (rollChance(seed.clusterChance)) {
    const presets = ORGANIC_SEED_PRESETS
      .filter((preset) => seed.clusterPresetIds.includes(preset.id))
      .map((preset) => withPresetParameters(preset, (gridMetrics) => ({
        density: flip(Number(preset.parameters(gridMetrics).density)),
      })));

    return createPresetPoolSeedPatch(state, locks, presets, {
      ageStampWeights: ORGANIC_AGE_STAMP_WEIGHTS,
      mutationChance: 0,
      region: createFullSeedRegion(state.gridMetrics),
    });
  }

  const { specimenSideRange } = RANDOMIZER_CONFIG['2d'].seed.organic;
  const side = Math.round(
    getShorterSide(state.gridMetrics) * randomFloat(...specimenSideRange),
  );
  const density = randomInteger(...seed.specimenDensityRange);
  const preset = withPresetParameters(SPARSE_RANDOM_PRESET, () => ({
    density: flip(density),
    scale: 1,
  }));

  return createPresetPoolSeedPatch(state, locks, [preset], {
    ageStampWeights: ORGANIC_AGE_STAMP_WEIGHTS,
    mutationChance: 0,
    region: createCentredSeedRegion(
      state.gridMetrics,
      Math.round(side * randomFloat(1, 1.3)),
      side,
    ),
  });
}

// Worms seed noise tuned to the rule (`seed.worms`): long worms thin out
// into a few long bodies from sparse noise and knot into networks from dense
// noise, crawling crowds keep moving at any density, and Caterpillars grows
// its worms from a few sparse clusters. Procedural rules surviving at 7 are
// crawlers.
function createWormsSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const config = RANDOMIZER_CONFIG['2d'].seed.worms;
  const survival: readonly number[] = state.rule.survival;

  return createRuleNoiseSeedPatch(
    state,
    locks,
    config.ruleSeeds,
    survival.includes(7) ? config.crawlerSeed : config.longSeed,
  );
}

// Noise tuned to Region A's preset (Worms, Microbes), or the fallback for
// other rules. An inverted seed flips the density, so the live share holds.
// Rolls read the rule they just rolled; Seed rolls read the current one.
function createRuleNoiseSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  ruleSeeds: Readonly<Record<string, RuleNoiseSeed | undefined>>,
  fallback: RuleNoiseSeed,
): Partial<InstrumentState> {
  const presetId = state.rulePresetSource?.id ?? '';
  const seed = (Object.hasOwn(ruleSeeds, presetId)
    ? ruleSeeds[presetId]
    : undefined) ?? fallback;
  const density = randomInteger(...seed.densityRange);
  const scale = seed.scaleRange ? randomInteger(...seed.scaleRange) : 1;
  const preset = withPresetParameters(SPARSE_RANDOM_PRESET, () => ({
    density: state.seedInverted ? 100 - density : density,
    scale,
  }));

  return createPresetPoolSeedPatch(state, locks, [preset], {
    mutationChance: 0,
    region: rollChance(seed.halfAreaChance ?? 0)
      ? createHalfAreaSeedRegion(state.gridMetrics)
      : createFullSeedRegion(state.gridMetrics),
  });
}

// A centred box with half the grid's area and the grid's proportions.
function createHalfAreaSeedRegion(gridMetrics: GridMetrics): SeedRegion {
  return clampSeedRegion(
    {
      height: Math.max(1, Math.round(gridMetrics.rows * Math.SQRT1_2)),
      width: Math.max(1, Math.round(gridMetrics.columns * Math.SQRT1_2)),
      xOffset: 0,
      yOffset: 0,
    },
    gridMetrics,
  );
}

// Scale rolls evenly on a log scale, so fine and coarse noise are as likely.
// An inverted seed flips the density, so the land share holds.
function createIslandsNoisePreset(
  state: InstrumentState,
  densityRange: readonly [min: number, max: number],
  [minScale, maxScale]: readonly [min: number, max: number],
): SeedPreset {
  const density = randomInteger(...densityRange);
  const scale = Math.round(
    Math.exp(randomFloat(Math.log(minScale), Math.log(Math.max(minScale, maxScale)))),
  );

  return withPresetParameters(SOFT_CLUSTERS_PRESET, () => ({
    density: state.seedInverted ? 100 - density : density,
    scale,
  }));
}

// Bands as wide as their gaps keep land and sea about even.
// Contour land: Terraces (a few large continents with lakes) or wide Contour
// Bands (crescent islands under Anneal). An inverted seed fills the other
// share of each band, so the land share holds.
function createIslandsContourPreset(state: InstrumentState): SeedPreset {
  const config = RANDOMIZER_CONFIG['2d'].seed.islands;
  const flipWidth = (width: number) => (state.seedInverted ? 100 - width : width);

  if (rollChance(0.5)) {
    return withPresetParameters(TERRACES_PRESET, (gridMetrics) => ({
      width: flipWidth(Number(TERRACES_PRESET.parameters(gridMetrics).width)),
    }));
  }

  return withPresetParameters(CONTOUR_BANDS_PRESET, (gridMetrics) => ({
    levels: config.contourBandLevels,
    scale: Math.max(8, Math.round(getShorterSide(gridMetrics) * config.contourBandScaleShare)),
    width: flipWidth(config.contourBandWidth),
  }));
}

function createIslandsShapePreset(kinds: readonly IslandsShapeKind[]): SeedPreset {
  const config = RANDOMIZER_CONFIG['2d'].seed.islands;
  const kind = choose(kinds);

  if (kind === 'warpedRings') {
    const size = randomInteger(...config.warpedRingBandSizeRange);

    return withPresetParameters(BULLSEYE_PRESET, () => ({
      gap: size,
      thickness: size,
      warp: 'on',
      warpAmount: config.warpedRingAmount,
      warpSize: config.warpedRingSize,
    }));
  }

  if (kind === 'checker') {
    const size = randomInteger(...config.checkerSizeRange);

    return withPresetParameters(
      CHECKER_BLOCKS_PRESET,
      () => ({ cellHeight: size, cellWidth: size }),
    );
  }

  const size = randomInteger(...config.bandSizeRange);

  return withPresetParameters(
    kind === 'rings' ? BULLSEYE_PRESET : NESTED_RECTANGLES_PRESET,
    () => ({ gap: size, thickness: size }),
  );
}

// Structured rolls a preset, or on `seed.structured.variedSeedChance` of
// rolls a varied seed in the usual random box: an outline, nested
// rectangles or diamonds, bars, a mesh, or a checkerboard with rolled
// thickness, gap, or spacing. When an active rule grows only from line ends
// (`activeRuleStarvesOnLines`), the roll keeps to shapes and spokes.
function createStructuredSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const config = RANDOMIZER_CONFIG['2d'].seed.structured;
  const shapesOnly = activeRuleStarvesOnLines(state);

  if (!rollChance(config.variedSeedChance)) {
    return createPresetPoolSeedPatch(
      state,
      locks,
      shapesOnly ? STRUCTURED_SHAPE_SEED_PRESETS : STRUCTURED_SEED_PRESETS,
    );
  }

  const kindWeights: Weights<StructuredSeedKind> = shapesOnly
    ? { ...config.variedKindWeights, bars: 0, checker: 0, mesh: 0 }
    : config.variedKindWeights;

  return createPresetPoolSeedPatch(
    state,
    locks,
    [createStructuredVariedSeedPreset(pickWeightedKey(kindWeights))],
    { mutationChance: 0 },
  );
}

function createStructuredVariedSeedPreset(kind: StructuredSeedKind): SeedPreset {
  const config = RANDOMIZER_CONFIG['2d'].seed.structured;

  switch (kind) {
    case 'outline': {
      const thickness = randomInteger(...config.outlineThicknessRange);

      return withPresetParameters(
        choose(STRUCTURED_OUTLINE_PRESETS),
        () => ({ thickness }),
      );
    }
    case 'nested':
    case 'nestedDiamond': {
      const thickness = randomInteger(...config.nestedThicknessRange);
      const gap = randomInteger(...config.nestedGapRange);

      return withPresetParameters(
        kind === 'nested' ? NESTED_RECTANGLES_PRESET : NESTED_DIAMONDS_PRESET,
        () => ({ gap, thickness }),
      );
    }
    case 'bars': {
      const thickness = randomInteger(...config.barThicknessRange);
      const spacing = randomInteger(...config.barSpacingRange);

      return withPresetParameters(
        choose([BAR_PRESETS.horizontal, BAR_PRESETS.vertical]),
        () => ({ offset: 0, spacing, thickness }),
      );
    }
    case 'mesh': {
      const thickness = randomInteger(...config.meshThicknessRange);
      const spacing = randomInteger(...config.meshSpacingRange);

      return withPresetParameters(OPEN_MESH_PRESET, () => ({
        xOffset: 0,
        xSpacing: spacing,
        xThickness: thickness,
        yOffset: 0,
        ySpacing: spacing,
        yThickness: thickness,
      }));
    }
    case 'checker': {
      const size = randomInteger(...config.checkerSizeRange);

      return withPresetParameters(
        CHECKER_BLOCKS_PRESET,
        () => ({ cellHeight: size, cellWidth: size }),
      );
    }
  }
}

// Geometric grows from one centred seed: a tiny shape (or a single cell when
// every active rule can birth from one neighbour), or a large seed 1 cell
// thick. Region A's preset may have its own mix (`seed.geometric.ruleSeeds`).
// Rolls read the rule they just rolled; Seed rolls read the current one.
function createGeometricSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const { ageStampWeights, seedKindWeights } = RANDOMIZER_CONFIG['2d'].seed.geometric;
  const ruleSeeds: Readonly<Record<string, GeometricRuleSeeds | undefined>> =
    RANDOMIZER_CONFIG['2d'].seed.geometric.ruleSeeds;
  const presetId = state.rulePresetSource?.id;
  const ruleSeed = presetId && Object.hasOwn(ruleSeeds, presetId)
    ? ruleSeeds[presetId]
    : undefined;
  const kindWeights: Weights<GeometricSeedKind> = ruleSeed?.kindWeights ?? seedKindWeights;
  const kind = pickWeightedKey(kindWeights);
  // A rule that grows only from line ends leaves a rectangle outline empty,
  // including Region B's under a preset's own shapes.
  const preferredShapes: readonly GeometricOutlineShape[] =
    ruleSeed?.outlineShapes ?? ['rectangle', 'diamond'];
  const fillableShapes = activeRuleStarvesOnLines(state)
    ? preferredShapes.filter((shape) => shape !== 'rectangle')
    : preferredShapes;
  const outlineShapes: readonly GeometricOutlineShape[] =
    fillableShapes.length > 0 ? fillableShapes : ['diamond'];
  const { presets, region } = kind === 'tiny'
    ? createGeometricTinySeed(state, locks)
    : createGeometricLargeSeed(state.gridMetrics, kind, outlineShapes);

  return createPresetPoolSeedPatch(state, locks, presets, {
    ageStampWeights,
    mutationChance: 0,
    region,
  });
}

// Mandala: Geometric's tiny centred seed, which grows out across the rings.
// Large seeds would start every ring at once.
function createMandalaSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const { presets, region } = createGeometricTinySeed(state, locks);

  return createPresetPoolSeedPatch(state, locks, presets, {
    ageStampWeights: RANDOMIZER_CONFIG['2d'].seed.geometric.ageStampWeights,
    mutationChance: 0,
    region,
  });
}

// A single cell becomes 2 cells on even sides; shapes draw from the
// even-grid sides when either side is even, so an even side is 6 or 8 and
// the other 5 to 8.
function createGeometricTinySeed(
  state: InstrumentState,
  locks: RandomizerLocks,
): GeometricSeed {
  const {
    evenGridShapeSides,
    pointSeedChance,
    shapeSides,
  } = RANDOMIZER_CONFIG['2d'].seed.geometric;
  const { gridMetrics } = state;
  const presetId = state.rulePresetSource?.id;
  const pointSeed = !locks.seedMode
    && !locks.seedRegion
    && !state.seedInverted
    && activeRulesBirthFromOneNeighbor(state)
    && !(presetId && GEOMETRIC_NO_POINT_RULE_IDS.has(presetId))
    && rollChance(pointSeedChance);
  const evenGrid = gridMetrics.columns % 2 === 0 || gridMetrics.rows % 2 === 0;
  const side = pointSeed
    ? 1
    : choose(evenGrid ? evenGridShapeSides : shapeSides);

  return {
    presets: pointSeed ? POINT_SEED_PRESETS : GEOMETRIC_SEED_PRESETS,
    region: createCentredSeedRegion(gridMetrics, side, side),
  };
}

// Sizes and spacing scale with the grid.
function createGeometricLargeSeed(
  gridMetrics: GridMetrics,
  kind: Exclude<GeometricSeedKind, 'tiny'>,
  outlineShapes: readonly GeometricOutlineShape[],
): GeometricSeed {
  const config = RANDOMIZER_CONFIG['2d'].seed.geometric;
  const { columns, rows } = gridMetrics;
  const shorterSide = getShorterSide(gridMetrics);

  switch (kind) {
    case 'outline': {
      const scale = randomFloat(...config.outlineScaleRange);
      const square = rollChance(config.outlineSquareChance);

      return {
        presets: outlineShapes.map((shape) => GEOMETRIC_OUTLINE_PRESETS[shape]),
        region: createCentredSeedRegion(
          gridMetrics,
          Math.round((square ? shorterSide : columns) * scale),
          Math.round((square ? shorterSide : rows) * scale),
        ),
      };
    }
    case 'nested': {
      const gap = Math.max(4, Math.round(shorterSide * randomFloat(...config.nestedGapRange)));

      return {
        presets: [withPresetParameters(NESTED_RECTANGLES_PRESET, () => ({ gap, thickness: 1 }))],
        region: createFullSeedRegion(gridMetrics),
      };
    }
    case 'boxMesh':
      return createGeometricMeshSeed(
        createScaledSpacing(gridMetrics, config.boxSpacingRange),
        createGeometricBoxRegion(gridMetrics),
      );
    case 'gridMesh':
      return createGeometricMeshSeed(
        createScaledSpacing(gridMetrics, config.gridMeshSpacingRange),
        createFullSeedRegion(gridMetrics),
      );
    case 'lines':
      return createGeometricLineSeed(gridMetrics);
  }
}

function createGeometricMeshSeed(
  spacing: number,
  region: SeedRegion,
): GeometricSeed {
  return {
    presets: [withPresetParameters(OPEN_MESH_PRESET, (regionGrid) => ({
      xOffset: 0,
      xSpacing: spacing,
      xThickness: getCentredBandThickness(regionGrid.columns),
      yOffset: 0,
      ySpacing: spacing,
      yThickness: getCentredBandThickness(regionGrid.rows),
    }))],
    region,
  };
}

// Horizontal or vertical: bars across the grid or in a centred box, one
// line through the centre, or a centre cross.
function createGeometricLineSeed(gridMetrics: GridMetrics): GeometricSeed {
  const config = RANDOMIZER_CONFIG['2d'].seed.geometric;
  const direction = rollChance(0.5) ? 'horizontal' : 'vertical';
  const getThickness = (regionGrid: GridMetrics) => getCentredBandThickness(
    direction === 'horizontal' ? regionGrid.rows : regionGrid.columns,
  );

  switch (choose(['bars', 'boxBars', 'single', 'cross'] as const)) {
    case 'bars': {
      const spacing = createScaledSpacing(gridMetrics, config.barSpacingRange);

      return {
        presets: [withPresetParameters(BAR_PRESETS[direction], (regionGrid) => ({
          offset: 0,
          spacing,
          thickness: getThickness(regionGrid),
        }))],
        region: createFullSeedRegion(gridMetrics),
      };
    }
    case 'boxBars': {
      const spacing = createScaledSpacing(gridMetrics, config.boxSpacingRange);

      return {
        presets: [withPresetParameters(BAR_PRESETS[direction], (regionGrid) => ({
          offset: 0,
          spacing,
          thickness: getThickness(regionGrid),
        }))],
        region: createGeometricBoxRegion(gridMetrics),
      };
    }
    case 'single':
      return {
        presets: [withPresetParameters(SINGLE_LINE_PRESETS[direction], (regionGrid) => ({
          offset: 0,
          thickness: getThickness(regionGrid),
        }))],
        region: createFullSeedRegion(gridMetrics),
      };
    case 'cross':
      return {
        presets: [withPresetParameters(CENTER_CROSS_PRESET, (regionGrid) => ({
          xOffset: 0,
          xThickness: getCentredBandThickness(regionGrid.columns),
          yOffset: 0,
          yThickness: getCentredBandThickness(regionGrid.rows),
        }))],
        region: createFullSeedRegion(gridMetrics),
      };
  }
}

function createGeometricBoxRegion(gridMetrics: GridMetrics) {
  const scale = randomFloat(...RANDOMIZER_CONFIG['2d'].seed.geometric.boxScaleRange);

  return createCentredSeedRegion(
    gridMetrics,
    Math.round(gridMetrics.columns * scale),
    Math.round(gridMetrics.rows * scale),
  );
}

function createScaledSpacing(
  gridMetrics: GridMetrics,
  range: readonly [min: number, max: number],
) {
  return Math.max(6, Math.round(getShorterSide(gridMetrics) * randomFloat(...range)));
}

// Line and mesh bands centre on their box's centre cell, so a band 1 cell
// thick on odd sides and 2 on even ones stays mirror-symmetric.
function getCentredBandThickness(side: number) {
  return side % 2 === 0 ? 2 : 1;
}

function getShorterSide(gridMetrics: GridMetrics) {
  return Math.max(1, Math.min(gridMetrics.columns, gridMetrics.rows));
}

// Each side shares its grid side's parity, so the seed sits exactly on the
// centre (resolveSeedBounds starts it at floor((grid - side) / 2)) and the
// rule keeps its mirror symmetry.
function createCentredSeedRegion(
  gridMetrics: GridMetrics,
  width: number,
  height: number,
): SeedRegion {
  const matchParity = (side: number, gridSide: number) => {
    const size = Math.max(1, side);

    return size + ((gridSide - size) % 2 === 0 ? 0 : 1);
  };

  return clampSeedRegion(
    {
      height: matchParity(height, gridMetrics.rows),
      width: matchParity(width, gridMetrics.columns),
      xOffset: 0,
      yOffset: 0,
    },
    gridMetrics,
  );
}

function withPresetParameters(
  preset: SeedPreset,
  overrides: (gridMetrics: GridMetrics) => SeedParameterValues,
): SeedPreset {
  return {
    ...preset,
    parameters: (gridMetrics) => ({
      ...preset.parameters(gridMetrics),
      ...overrides(gridMetrics),
    }),
  };
}

function findSeedPreset(id: string) {
  const preset = SEED_PRESETS.find((candidate) => candidate.id === id);

  if (!preset) {
    throw new Error(`Missing seed preset: ${id}.`);
  }

  return preset;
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
    ageStampRamp: resolveRandomSeedAgeStampRamp(state, locks),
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
  return getActiveRuleBirths(state).every((birth) => birth.includes(1));
}

// A straight line, however thick, gives the Moore 8 cells beside it 3
// neighbours, so a Moore 8 rule without birth at 3 grows only from line ends
// (Structured and geometric surveys). Other neighbourhoods count differently
// and were not surveyed.
function activeRuleStarvesOnLines(state: InstrumentState) {
  return getRuleNeighborhoodId(state.ruleNeighborhoodMask) === 'moore8'
    && getActiveRuleBirths(state).some((birth) => !birth.includes(3));
}

// Domain rules (Anneal, Day & Night, Holstein, and generated domain rules)
// treat live and dead cells alike: a live cell with s of N neighbours
// survives exactly when a dead cell with N - s is not born.
function activeRulesSwapLiveAndDead(state: InstrumentState) {
  const neighborCount = getActiveRuleNeighborCount(state.ruleNeighborhoodMask);
  const rules = state.ruleSplit.enabled
    ? [state.rule, state.ruleSplit.secondaryRule]
    : [state.rule];

  return rules.every((rule) => {
    const births: readonly number[] = rule.birth;

    return rule.stateCount === 2
      && rule.survival.length + births.length === neighborCount + 1
      && rule.survival.every((count) => !births.includes(neighborCount - count));
  });
}

function getActiveRuleBirths(
  state: InstrumentState,
): readonly (readonly number[])[] {
  return state.ruleSplit.enabled
    ? [state.rule.birth, state.ruleSplit.secondaryRule.birth]
    : [state.rule.birth];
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

// Rolled after the visual, since the ramp depends on whether Age loops; a
// locked age stamp keeps its ramp.
export function createSeedAgeStampRampPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
): Partial<InstrumentState> {
  return locks.seedAgeStamp
    ? {}
    : {
        seedAgeStampRamp: rollSeedAgeStampRamp(
          state.seedAgeStampMode,
          state.ageLoop,
          RANDOMIZER_CONFIG['2d'].seed.ageStampRamp,
          getFocusAgeStampConfig(focus)?.unrepeatedModes,
        ),
      };
}

// Focuses with their own age stamp mix (Organic, Islands); others use
// `seed.ageStampWeights`.
function getFocusAgeStampConfig(focus: InstrumentRandomizerFocus) {
  const { seed } = RANDOMIZER_CONFIG['2d'];

  return focus === 'organic'
    ? seed.organic.ageStamp
    : focus === 'islands'
      ? seed.islands.ageStamp
      : undefined;
}

// The age stamp lock covers its ramp; a rolled stamp starts from the plain
// ramp until `createSeedAgeStampRampPatch` rolls one.
function resolveRandomSeedAgeStampRamp(
  state: InstrumentState,
  locks: RandomizerLocks,
) {
  return locks.seedAgeStamp
    ? state.seedAgeStampRamp
    : DEFAULT_SEED_AGE_STAMP_RAMP;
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
    seedAgeStampRamp: settings.ageStampRamp,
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
    seedAgeStampRamp: resolveRandomSeedAgeStampRamp(state, locks),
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

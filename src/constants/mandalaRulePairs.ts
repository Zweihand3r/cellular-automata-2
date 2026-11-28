import type { RuleSplitRingShape } from '../simulation/rules/ruleSplit';

// Where Mandala can draw: a Rings shape, or Bands at 0° (horizontal) or 90°
// (vertical).
export type MandalaShape = RuleSplitRingShape | 'horizontal-bands' | 'vertical-bands';

// Mandala's ordered rule pairs: Region A's preset (the centre), then each
// Region B partner with the shapes the pair crossed. Mandala survey
// (offline, 241×141, Moore 8, rings 12 cells wide, 3×3 centre seed, 300
// steps): a pair is listed for a shape when the picture reached the grid
// edge with both kinds of ring patterned, and listed at all when it did on
// three shapes or more. The centre is a crisp symmetric-growth rule (Circuit
// Genesis, Bloomerang, B23/S0145678/C8, H-trees, ThrillGrill) with any
// carrier that crosses its ring (Waves, Bloom, Maze, and Circuit rules, or
// another symmetric-growth rule), or a carrier that grows from the seed
// alone (BelZhab, Fireworks, Magnezones) with symmetric-growth rules around
// it. The parity rules (Fredkin, Replicator, Gnarl) are left out: they
// re-birth a sixth to a quarter of their cells every step, mostly
// flickering, which reads as noise in a live mandala. Diamond rings meet the
// front with a 45° staircase that B3 births cannot cross, so most Bloom and
// Maze carriers skip diamonds.
export type RulePairShapes = Readonly<
  Record<string, Readonly<Record<string, readonly MandalaShape[]>>>
>;

const ALL_MANDALA_SHAPES: readonly MandalaShape[] = [
  'circle', 'square', 'diamond', 'horizontal-bands', 'vertical-bands',
];

export const MANDALA_RULE_PAIRS: RulePairShapes = {
  'circuit-genesis': {
    fireworks: ALL_MANDALA_SHAPES,
    'flaming-starbows': ALL_MANDALA_SHAPES,
    rainzha: ALL_MANDALA_SHAPES,
    spirals: ALL_MANDALA_SHAPES,
    xtasy: ALL_MANDALA_SHAPES,
    belzhab: ALL_MANDALA_SHAPES,
    bugs: ['square', 'horizontal-bands', 'vertical-bands'],
    coagulations: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    coral: ['square', 'horizontal-bands', 'vertical-bands'],
    'drylife-without-death': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'life-without-death': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'pedestrian-life-without-death': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'plow-world': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'slow-blob': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'land-rush': ALL_MANDALA_SHAPES,
    maze: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'maze-with-mice': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    mazectric: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'mazectric-with-mice': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'belzhab-sediment': ALL_MANDALA_SHAPES,
    magnezones: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    bloomerang: ALL_MANDALA_SHAPES,
    'b23-s0145678-c8': ALL_MANDALA_SHAPES,
    'h-trees': ALL_MANDALA_SHAPES,
    thrillgrill: ALL_MANDALA_SHAPES,
  },
  bloomerang: {
    fireworks: ['circle', 'horizontal-bands', 'vertical-bands'],
    'flaming-starbows': ALL_MANDALA_SHAPES,
    xtasy: ALL_MANDALA_SHAPES,
    belzhab: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'drylife-without-death': ['square', 'diamond', 'horizontal-bands', 'vertical-bands'],
    'life-without-death': ['circle', 'horizontal-bands', 'vertical-bands'],
    'lowdeath-without-death': ['square', 'horizontal-bands', 'vertical-bands'],
    'pedestrian-life-without-death': ['circle', 'horizontal-bands', 'vertical-bands'],
    'plow-world': ['square', 'diamond', 'horizontal-bands', 'vertical-bands'],
    'land-rush': ALL_MANDALA_SHAPES,
    maze: ['circle', 'diamond', 'horizontal-bands', 'vertical-bands'],
    'maze-with-mice': ALL_MANDALA_SHAPES,
    mazectric: ['square', 'horizontal-bands', 'vertical-bands'],
    'mazectric-with-mice': ALL_MANDALA_SHAPES,
    'belzhab-sediment': ALL_MANDALA_SHAPES,
    magnezones: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'circuit-genesis': ALL_MANDALA_SHAPES,
    'b23-s0145678-c8': ALL_MANDALA_SHAPES,
    'h-trees': ALL_MANDALA_SHAPES,
    thrillgrill: ALL_MANDALA_SHAPES,
  },
  'b23-s0145678-c8': {
    fireworks: ALL_MANDALA_SHAPES,
    'flaming-starbows': ALL_MANDALA_SHAPES,
    rainzha: ['circle', 'square', 'diamond', 'vertical-bands'],
    spirals: ['circle', 'square', 'diamond', 'vertical-bands'],
    xtasy: ALL_MANDALA_SHAPES,
    belzhab: ALL_MANDALA_SHAPES,
    coagulations: ['square', 'horizontal-bands', 'vertical-bands'],
    'drylife-without-death': ['square', 'horizontal-bands', 'vertical-bands'],
    'lowdeath-without-death': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'plow-world': ['square', 'horizontal-bands', 'vertical-bands'],
    'land-rush': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    maze: ['circle', 'horizontal-bands', 'vertical-bands'],
    'maze-with-mice': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    mazectric: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'mazectric-with-mice': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'belzhab-sediment': ALL_MANDALA_SHAPES,
    magnezones: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'circuit-genesis': ALL_MANDALA_SHAPES,
    bloomerang: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'h-trees': ALL_MANDALA_SHAPES,
    thrillgrill: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
  },
  'h-trees': {
    fireworks: ALL_MANDALA_SHAPES,
    'flaming-starbows': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    rainzha: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    spirals: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    xtasy: ALL_MANDALA_SHAPES,
    belzhab: ALL_MANDALA_SHAPES,
    'belzhab-sediment': ALL_MANDALA_SHAPES,
    'circuit-genesis': ALL_MANDALA_SHAPES,
    bloomerang: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'b23-s0145678-c8': ALL_MANDALA_SHAPES,
    thrillgrill: ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
  },
  thrillgrill: {
    fireworks: ['square', 'horizontal-bands', 'vertical-bands'],
    'flaming-starbows': ALL_MANDALA_SHAPES,
    rainzha: ALL_MANDALA_SHAPES,
    spirals: ALL_MANDALA_SHAPES,
    xtasy: ALL_MANDALA_SHAPES,
    belzhab: ALL_MANDALA_SHAPES,
    coagulations: ALL_MANDALA_SHAPES,
    'drylife-without-death': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'life-without-death': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'lowdeath-without-death': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'pedestrian-life-without-death': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'plow-world': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'land-rush': ALL_MANDALA_SHAPES,
    maze: ['square', 'diamond', 'horizontal-bands', 'vertical-bands'],
    'maze-with-mice': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    mazectric: ['square', 'horizontal-bands', 'vertical-bands'],
    'mazectric-with-mice': ALL_MANDALA_SHAPES,
    'belzhab-sediment': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    magnezones: ALL_MANDALA_SHAPES,
    'circuit-genesis': ALL_MANDALA_SHAPES,
    bloomerang: ALL_MANDALA_SHAPES,
    'b23-s0145678-c8': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
    'h-trees': ['circle', 'square', 'horizontal-bands', 'vertical-bands'],
  },
  belzhab: {
    'circuit-genesis': ALL_MANDALA_SHAPES,
    bloomerang: ALL_MANDALA_SHAPES,
    'b23-s0145678-c8': ALL_MANDALA_SHAPES,
    'h-trees': ALL_MANDALA_SHAPES,
    thrillgrill: ALL_MANDALA_SHAPES,
  },
  fireworks: {
    'circuit-genesis': ALL_MANDALA_SHAPES,
    'b23-s0145678-c8': ALL_MANDALA_SHAPES,
    'h-trees': ALL_MANDALA_SHAPES,
  },
  magnezones: {
    'circuit-genesis': ALL_MANDALA_SHAPES,
    bloomerang: ALL_MANDALA_SHAPES,
    'b23-s0145678-c8': ALL_MANDALA_SHAPES,
    thrillgrill: ALL_MANDALA_SHAPES,
  },
};

export const MANDALA_CENTRE_PRESET_IDS = Object.keys(MANDALA_RULE_PAIRS);
export const MANDALA_PARTNER_PRESET_IDS = [
  ...new Set(Object.values(MANDALA_RULE_PAIRS).flatMap(Object.keys)),
];
// Partners that only carry the front (Waves, Bloom, Maze, Circuit): every
// partner but the symmetric-growth presets.
const SYMMETRIC_GROWTH_PRESET_IDS = [
  'circuit-genesis', 'bloomerang', 'b23-s0145678-c8', 'h-trees',
  'thrillgrill',
];
export const MANDALA_CARRIER_PRESET_IDS = MANDALA_PARTNER_PRESET_IDS.filter(
  (id) => !SYMMETRIC_GROWTH_PRESET_IDS.includes(id),
);

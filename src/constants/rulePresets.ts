import type { Moore8Rule } from '../simulation/rules/moore8Rule';
import {
  getRuleNeighborhood,
  type StandardRuleNeighborhoodId,
} from '../simulation/rules/ruleNeighborhood';
import { parseRuleCounts } from '../simulation/rules/ruleNotation';
import {
  createRuleCatalogEntries,
  findMatchingRuleCatalogEntry as findCatalogEntry,
  validateRuleCatalog,
  type OuterTotalisticRule,
  type RuleCatalogEntry,
  type RulePresetDefinition,
  type RulePresetProvenance,
} from '../simulation/rules/ruleCatalog';
import type { RuleNeighborCount } from '../simulation/rules/ruleTypes';

export type RuleTrait =
  | 'balanced'
  | 'block-invariant'
  // Grows steadily outward from a small seed.
  | 'blooming'
  | 'branching'
  // Leaves lasting bars and pads of live cells on a refractory wave board.
  | 'circuit'
  | 'complement'
  | 'compartmentalized'
  | 'dense'
  | 'diamond-domain'
  | 'diamond-growth'
  // Live and dead territories that keep merging from balanced noise.
  | 'domain'
  | 'expanding'
  | 'explosive'
  | 'fast-settling'
  | 'geometric'
  | 'immortal'
  | 'life-like'
  | 'maze'
  | 'mobile'
  | 'organic'
  | 'oscillatory'
  | 'oscillator-rich'
  | 'parity'
  | 'phoenix'
  | 'replicative'
  | 'saturating'
  | 'settling'
  | 'smoothing'
  | 'spaceship-rich'
  | 'strobing'
  // Grows a symmetric geometric picture from a tiny centred seed.
  | 'symmetric-growth'
  // Moving shapes leave lasting tracks that trails reveal as a board.
  | 'traces'
  // Live fronts sweep the grid trailing refractory bands: rings and spirals.
  | 'waves';

const MOORE8_RULE_TRAITS: Partial<
  Record<string, readonly RuleTrait[]>
> = {
  conway: ['balanced', 'life-like'],
  '2x2': ['balanced', 'block-invariant', 'geometric'],
  '34-life': ['expanding', 'explosive', 'life-like', 'oscillator-rich', 'spaceship-rich'],
  // Geometric survey (tiny symmetric seeds): Circuit Genesis, 9:43 at
  // Knight, ThrillGrill, H-trees, and the parity rules grow crisp pictures;
  // Bloomerang and B23/S0145678/C8 are crisp for 100-200 steps and then
  // churn as symmetric mandalas. Solid islands grow amongst static fills
  // solid; Virus, Magnezones, SnowLife, and B2/S2345 mostly stalled or
  // churned into noise from Geometric's seeds, so they are untagged.
  '9-43-at-knight': ['symmetric-growth'],
  amoeba: ['dense', 'organic'],
  anneal: ['complement', 'domain', 'smoothing'],
  'anti-life': ['complement', 'strobing'],
  assimilation: ['block-invariant', 'dense', 'diamond-domain'],
  // B1/S1/C5 fills the grid from any seed but churns forever: a fire, not a
  // flower, so it is not tagged `blooming`.
  'b2-s2345': ['maze'],
  'b23-s0145678-c8': ['circuit', 'symmetric-growth'],
  'b23-s145678-c6': ['circuit'],
  'b23-s145678-c7': ['circuit'],
  'b25-s4': ['explosive', 'replicative'],
  bacteria: ['dense', 'organic'],
  bloomerang: ['symmetric-growth'],
  'belzhab-sediment': ['circuit'],
  bombers: ['traces'],
  'brians-brain': ['traces'],
  // Solid round blooms whose age rings show clearly (behaviour survey).
  bugs: ['blooming'],
  'circuit-genesis': ['symmetric-growth'],
  coagulations: ['blooming', 'dense', 'expanding', 'organic', 'saturating'],
  coral: ['blooming', 'dense', 'expanding', 'saturating'],
  'day-and-night': ['balanced', 'complement', 'domain'],
  diamoeba: ['block-invariant', 'dense', 'diamond-growth', 'expanding', 'organic'],
  'dot-life': ['expanding', 'explosive', 'life-like'],
  'dry-life': ['expanding', 'explosive', 'life-like'],
  'drylife-without-death': ['blooming', 'immortal'],
  'eight-life': ['balanced', 'life-like'],
  fireworks: ['waves'],
  'flaming-starbows': ['waves'],
  flock: ['oscillatory', 'settling'],
  fredkin: ['parity', 'replicative', 'symmetric-growth'],
  glissergy: ['traces'],
  gnarl: ['branching', 'explosive', 'geometric', 'symmetric-growth'],
  'grounded-life': ['balanced', 'life-like'],
  'h-trees': ['blooming', 'geometric', 'immortal', 'symmetric-growth'],
  'high-life': ['balanced', 'life-like', 'replicative'],
  holstein: ['domain'],
  iceballs: ['dense', 'diamond-growth', 'organic'],
  'inverse-life': ['complement', 'strobing'],
  // A round maze whose churning islands settle (behaviour survey).
  'land-rush': ['maze'],
  'life-without-death': ['blooming', 'expanding', 'immortal', 'saturating'],
  'live-free-or-die': ['explosive', 'phoenix'],
  'long-life': ['geometric', 'oscillatory', 'settling'],
  'lowdeath-without-death': ['blooming', 'immortal'],
  'majority-vote': ['dense', 'smoothing'],
  maze: ['expanding', 'geometric', 'maze'],
  'maze-with-mice': ['expanding', 'geometric', 'maze', 'mobile'],
  mazectric: ['geometric', 'maze'],
  'mazectric-with-mice': ['maze', 'mobile'],
  'morley-move': ['fast-settling', 'mobile', 'spaceship-rich'],
  orthogo: ['traces'],
  'oscillators-rule': ['oscillatory', 'settling'],
  'pedestrian-life': ['balanced', 'life-like'],
  'pedestrian-life-without-death': ['blooming', 'immortal'],
  'plow-world': ['blooming', 'immortal'],
  'pseudo-life': ['balanced', 'life-like'],
  rainzha: ['waves'],
  replicator: ['geometric', 'parity', 'replicative', 'symmetric-growth'],
  seeds: ['explosive', 'phoenix'],
  serviettes: ['branching', 'explosive', 'phoenix'],
  'slow-blob': ['blooming'],
  snake: ['traces'],
  // Spiral and Polygonal Growth and B2/S34568/C10 are not tagged `blooming`:
  // from Bloom's seeds they grew a third of the time or less, mostly
  // stalling within a few cells (Bloom survey). Both fill from noise.
  spirals: ['waves'],
  stains: ['saturating'],
  'star-trek': ['mobile', 'spaceship-rich'],
  'star-wars': ['traces'],
  sticks: ['traces'],
  thrillgrill: ['symmetric-growth'],
  transers: ['traces'],
  'transers-2': ['traces'],
  'walled-cities': ['compartmentalized'],
  xtasy: ['waves'],
};

const VON_NEUMANN4_RULE_TRAITS: Partial<
  Record<string, readonly RuleTrait[]>
> = {
  'frost-n': ['blooming'],
  'ulam-warburton': ['blooming', 'immortal'],
};

type RulePresetGroup = {
  definitions: readonly RulePresetDefinition<StandardRuleNeighborhoodId>[];
  provenance: RulePresetProvenance;
};

const MOORE8_BINARY_LIFEWIKI_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'LifeWiki Life-like rule catalog',
  sourceUrls: [
    'https://conwaylife.com/wiki/List_of_Life-like_rules',
  ],
  tier: 'catalogued',
};

const MOORE8_BINARY_LIFEWIKI_MCELL_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'LifeWiki and MCell Life-like catalogs',
  sourceUrls: [
    'https://conwaylife.com/wiki/List_of_Life-like_rules',
    'https://github.com/MiDevel/mcell-webapp/blob/main/data/rules.txt',
  ],
  tier: 'catalogued',
};

const MOORE8_BINARY_NOTATION_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'notation',
  sourceLabel: 'LifeWiki, Golly, and ConwayLife rule research',
  sourceUrls: [
    'https://conwaylife.com/wiki/List_of_Life-like_rules',
    'https://github.com/AlephAlpha/golly/tree/34de86c7ae41b9d82badb6fba6517418ea79dc05/Patterns/Life-Like',
    'https://conwaylife.com/forums/viewtopic.php?p=96710',
  ],
  tier: 'community',
};

const MOORE8_GENERATIONS_GOLLY_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'Golly Generations examples',
  sourceUrls: [
    'https://golly.sourceforge.io/Help/Algorithms/Generations.html',
  ],
  tier: 'catalogued',
};

const MOORE8_GENERATIONS_MCELL_LIFEWIKI_PROVENANCE:
  RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'MCell and LifeWiki Generations catalogs',
  sourceUrls: [
    'https://github.com/MiDevel/mcell-webapp/blob/main/data/rules.txt',
    'https://conwaylife.com/wiki/Generations',
  ],
  tier: 'catalogued',
};

// State-count and S0 variants of MCell's BelZhab Sediment, chosen by this
// app's own rule survey for the Circuit focus.
const MOORE8_GENERATIONS_SEDIMENT_VARIANT_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'notation',
  sourceLabel: 'App survey of MCell BelZhab Sediment variants',
  sourceUrls: [
    'https://github.com/MiDevel/mcell-webapp/blob/main/data/rules.txt',
  ],
  tier: 'experiment',
};

const MOORE8_GENERATIONS_NOTATION_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'notation',
  sourceLabel: 'Golly Generations pattern collection',
  sourceUrls: [
    'https://github.com/AlephAlpha/golly/tree/34de86c7ae41b9d82badb6fba6517418ea79dc05/Patterns/Generations',
  ],
  tier: 'catalogued',
};

const VON_NEUMANN4_BINARY_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'LifeWiki, MCell, and Ulam-Warburton references',
  sourceUrls: [
    'https://conwaylife.com/wiki/Square_tiling#Range-1_cases',
    'https://conwaylife.com/wiki/Parity_rule_replicator',
    'https://github.com/MiDevel/mcell-webapp/blob/main/data/rules.txt',
    'https://arxiv.org/abs/1901.10565',
  ],
  tier: 'catalogued',
};

const VON_NEUMANN4_GENERATIONS_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'MCell Generations catalog',
  sourceUrls: [
    'https://github.com/MiDevel/mcell-webapp/blob/main/data/rules.txt',
  ],
  tier: 'catalogued',
};

const MOORE24_NAMED_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'CAViewer and ConwayLife HROT community references',
  sourceUrls: [
    'https://jedlimlx.github.io/Cellular-Automaton-Viewer/wiki/Sample-Rules.html',
    'https://conwaylife.com/forums/search.php?author_id=2299&sr=posts',
  ],
  tier: 'community',
};

const MOORE24_EXPERIMENT_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'notation',
  sourceLabel: 'CAViewer and ConwayLife HROT experiments',
  sourceUrls: [
    'https://jedlimlx.github.io/Cellular-Automaton-Viewer/wiki/Sample-Rules.html',
    'https://conwaylife.com/forums/search.php?author_id=2299&sr=posts',
  ],
  tier: 'experiment',
};

const VON_NEUMANN12_EXPERIMENT_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'notation',
  sourceLabel: 'CAViewer and ConwayLife HROT experiments',
  sourceUrls: [
    'https://jedlimlx.github.io/Cellular-Automaton-Viewer/wiki/Sample-Rules.html',
    'https://conwaylife.com/forums/viewtopic.php?f=11&t=6769',
  ],
  tier: 'experiment',
};

const RULE_PRESET_GROUPS = [
  {
    // Moore 8 · Binary · LifeWiki
    definitions: [
      createMoore8BinaryDefinition('conway', "Conway's Life", '3', '23'),
      createMoore8BinaryDefinition('2x2', '2x2', '36', '125'),
      createMoore8BinaryDefinition('34-life', '34 Life', '34', '34'),
      createMoore8BinaryDefinition('amoeba', 'Amoeba', '357', '1358'),
      createMoore8BinaryDefinition('anneal', 'Anneal / Vote 4/5', '4678', '35678'),
      createMoore8BinaryDefinition('anti-life', 'AntiLife', '0123478', '01234678'),
      createMoore8BinaryDefinition('assimilation', 'Assimilation', '345', '4567'),
      createMoore8BinaryDefinition('b25-s4', 'B25/S4', '25', '4'),
      createMoore8BinaryDefinition('bacteria', 'Bacteria', '34', '456'),
      createMoore8BinaryDefinition('coagulations', 'Coagulations', '378', '235678'),
      createMoore8BinaryDefinition('coral', 'Coral', '3', '45678'),
      createMoore8BinaryDefinition('day-and-night', 'Day & Night', '3678', '34678'),
      createMoore8BinaryDefinition('diamoeba', 'Diamoeba', '35678', '5678'),
      createMoore8BinaryDefinition('dot-life', 'DotLife', '3', '023'),
      createMoore8BinaryDefinition('dry-life', 'DryLife', '37', '23'),
      createMoore8BinaryDefinition('eight-life', 'EightLife', '3', '238'),
      createMoore8BinaryDefinition('flock', 'Flock', '3', '12'),
      createMoore8BinaryDefinition('fredkin', 'Fredkin', '1357', '02468'),
      createMoore8BinaryDefinition('gnarl', 'Gnarl', '1', '1'),
      createMoore8BinaryDefinition('grounded-life', 'Grounded Life', '35', '23'),
      createMoore8BinaryDefinition('high-life', 'HighLife', '36', '23'),
      createMoore8BinaryDefinition('iceballs', 'Iceballs', '25678', '5678'),
      createMoore8BinaryDefinition('inverse-life', 'InverseLife', '0123478', '34678'),
      createMoore8BinaryDefinition('life-without-death', 'Life without Death', '3', '012345678'),
      createMoore8BinaryDefinition('live-free-or-die', 'Live Free or Die', '2', '0'),
      createMoore8BinaryDefinition('long-life', 'Long Life', '345', '5'),
      createMoore8BinaryDefinition('majority-vote', 'Majority / Vote', '5678', '45678'),
      createMoore8BinaryDefinition('maze', 'Maze', '3', '12345'),
      createMoore8BinaryDefinition('maze-with-mice', 'Maze with Mice', '37', '12345'),
      createMoore8BinaryDefinition('mazectric', 'Mazectric', '3', '1234'),
      createMoore8BinaryDefinition('morley-move', 'Morley / Move', '368', '245'),
      createMoore8BinaryDefinition('oscillators-rule', 'Oscillators Rule', '45', '1235'),
      createMoore8BinaryDefinition('pedestrian-life', 'Pedestrian Life', '38', '23'),
      createMoore8BinaryDefinition('pseudo-life', 'Pseudo Life', '357', '238'),
      createMoore8BinaryDefinition('replicator', 'Replicator', '1357', '1357'),
      createMoore8BinaryDefinition('seeds', 'Seeds', '2', ''),
      createMoore8BinaryDefinition('serviettes', 'Serviettes', '234', ''),
      createMoore8BinaryDefinition('stains', 'Stains', '3678', '235678'),
      createMoore8BinaryDefinition('star-trek', 'Star Trek', '3', '0248'),
      createMoore8BinaryDefinition('walled-cities', 'Walled Cities', '45678', '2345'),
    ],
    provenance: MOORE8_BINARY_LIFEWIKI_PROVENANCE,
  },
  {
    // Moore 8 · Binary · LifeWiki and MCell
    definitions: [
      createMoore8BinaryDefinition('h-trees', 'H-trees', '1', '012345678'),
      createMoore8BinaryDefinition('fuzz', 'Fuzz', '1', '014567'),
      createMoore8BinaryDefinition('snakeskin', 'Snakeskin', '1', '134567'),
      createMoore8BinaryDefinition('corrosion-of-conformity', 'Corrosion of Conformity', '3', '124'),
      createMoore8BinaryDefinition('shoots-and-roots', 'Shoots and Roots', '3', '245678'),
      createMoore8BinaryDefinition('dance', 'Dance', '34', '35'),
      createMoore8BinaryDefinition('blinkers', 'Blinkers', '345', '2'),
      createMoore8BinaryDefinition('spiral-and-polygonal-growth', 'Spiral and Polygonal Growth', '34568', '15678'),
      createMoore8BinaryDefinition('gems', 'Gems', '3457', '4568'),
      createMoore8BinaryDefinition('gems-minor', 'Gems Minor', '34578', '456'),
      createMoore8BinaryDefinition('land-rush', 'Land Rush', '35', '234578'),
      createMoore8BinaryDefinition('eppstein', 'Eppstein', '35', '236'),
      createMoore8BinaryDefinition('bugs', 'Bugs', '3567', '15678'),
      createMoore8BinaryDefinition('cheerios', 'Cheerios', '35678', '34567'),
      createMoore8BinaryDefinition('holstein', 'Holstein', '35678', '4678'),
      createMoore8BinaryDefinition('geology', 'Geology', '3578', '24678'),
      createMoore8BinaryDefinition('virus', 'Virus', '36', '235'),
      createMoore8BinaryDefinition('sqrt-replicator', 'sqrt Replicator', '36', '245'),
      createMoore8BinaryDefinition('castles', 'Castles', '3678', '135678'),
      createMoore8BinaryDefinition('life-skyhigh', 'Life SkyHigh', '368', '236'),
      createMoore8BinaryDefinition('lowdeath', 'LowDeath', '368', '238'),
      createMoore8BinaryDefinition('mazectric-with-mice', 'Mazectric with Mice', '37', '1234'),
      createMoore8BinaryDefinition('electrified-maze', 'Electrified Maze', '45', '12345'),
      createMoore8BinaryDefinition('rings-n-slugs', "Rings 'n' Slugs", '56', '14568'),
      createMoore8BinaryDefinition('feux', 'Feux', '1358', '0247'),
      createMoore8BinaryDefinition('forrest-of-ls', 'Forrest of Ls', '168', '236'),
      createMoore8BinaryDefinition('magnezones', 'Magnezones', '3', '123678'),
      createMoore8BinaryDefinition('snowlife', 'SnowLife', '3', '1237'),
      createMoore8BinaryDefinition('eightflock', 'EightFlock', '3', '128'),
      createMoore8BinaryDefinition('lowlife', 'LowLife', '3', '13'),
      createMoore8BinaryDefinition('lifeguard-2', 'Lifeguard 2', '3', '4567'),
      createMoore8BinaryDefinition('never-happy', 'Never Happy', '345', '0456'),
      createMoore8BinaryDefinition('land-rush-2', 'Land Rush 2', '36', '234578'),
      createMoore8BinaryDefinition('highflock', 'HighFlock', '36', '12'),
      createMoore8BinaryDefinition('ironflock', 'IronFlock', '36', '128'),
      createMoore8BinaryDefinition('ironlife', 'IronLife', '36', '238'),
      createMoore8BinaryDefinition('slow-blob', 'Slow Blob', '367', '125678'),
      createMoore8BinaryDefinition('drighlife', 'DrighLife', '367', '23'),
      createMoore8BinaryDefinition('2x2-2', '2x2 2', '3678', '1258'),
      createMoore8BinaryDefinition('lowdeath-without-death', 'LowDeath without Death', '368', '012345678'),
      createMoore8BinaryDefinition('drylife-without-death', 'DryLife without Death', '37', '012345678'),
      createMoore8BinaryDefinition('plow-world', 'Plow World', '378', '012345678'),
      createMoore8BinaryDefinition('pedestrian-life-without-death', 'Pedestrian Life without Death', '38', '012345678'),
      createMoore8BinaryDefinition('pedestrian-flock', 'Pedestrian Flock', '38', '12'),
      createMoore8BinaryDefinition('lifeguard-1', 'Lifeguard 1', '48', '234'),
    ],
    provenance: MOORE8_BINARY_LIFEWIKI_MCELL_PROVENANCE,
  },
  {
    // Moore 8 · Binary · LifeWiki additions and HoneyLife correction
    definitions: [
      createMoore8BinaryDefinition('honeylife', 'HoneyLife', '38', '238'),
      createMoore8BinaryDefinition('honeyflock', 'HoneyFlock', '38', '128'),
      createMoore8BinaryDefinition('dryflock', 'DryFlock', '37', '12'),
      createMoore8BinaryDefinition(
        'lowflockdeath',
        'LowFlockDeath',
        '368',
        '128',
      ),
      createMoore8BinaryDefinition(
        'solid-islands-grow-amongst-static',
        'Solid islands grow amongst static',
        '12678',
        '15678',
      ),
    ],
    provenance: MOORE8_BINARY_LIFEWIKI_PROVENANCE,
  },
  {
    // Moore 8 · Binary · Documented notation-first rules
    definitions: [
      createMoore8BinaryDefinition(
        'b368-s12578',
        'B368/S12578/C2',
        '368',
        '12578',
        'App description · 4c/13 replicator, guns, and Rule 110 cells',
      ),
      createMoore8BinaryDefinition(
        'b2-s13',
        'B2/S13/C2',
        '2',
        '13',
        'App description · Rare B2 replicator rule',
      ),
      createMoore8BinaryDefinition(
        'b2-s2345',
        'B2/S2345/C2',
        '2',
        '2345',
        'App description · Barriers, single-use wires, and logic',
      ),
      createMoore8BinaryDefinition(
        'b3-s2',
        'B3/S2/C2',
        '3',
        '2',
        'App description · Still lifes, common oscillators, and universality',
      ),
      createMoore8BinaryDefinition(
        'b3678-s23',
        'B3678/S23/C2',
        '3678',
        '23',
        'App description · Black-and-white reversal of InverseLife',
      ),
      createMoore8BinaryDefinition(
        'b378-s2458',
        'B378/S2458/C2',
        '378',
        '2458',
        'App description · Orthogonal spaceship and p7 oscillator',
      ),
      createMoore8BinaryDefinition(
        'b3578-s23',
        'B3578/S23/C2',
        '3578',
        '23',
        'App description · Clean two-dimensional replicator',
      ),
    ],
    provenance: MOORE8_BINARY_NOTATION_PROVENANCE,
  },
  {
    // Moore 8 · Binary · LifeWiki B0 catalog
    definitions: [
      createMoore8BinaryDefinition('wickstretcher-and-the-parasites', 'Wickstretcher and the Parasites', '01356', '012345'),
      createMoore8BinaryDefinition('oils', 'Oils', '014', '2'),
      createMoore8BinaryDefinition('invertamaze', 'Invertamaze', '028', '0124'),
      createMoore8BinaryDefinition('neon-blobs', 'Neon Blobs', '08', '4'),
    ],
    provenance: MOORE8_BINARY_LIFEWIKI_PROVENANCE,
  },
  {
    // Moore 8 · Generations · Golly
    definitions: [
      createMoore8GenerationsDefinition('brians-brain', "Brian's Brain", '2', '', 3),
      createMoore8GenerationsDefinition('star-wars', 'Star Wars', '2', '345', 4),
      createMoore8GenerationsDefinition('banners', 'Banners', '3457', '2367', 5),
      createMoore8GenerationsDefinition('cooties', 'Cooties', '2', '23', 8),
    ],
    provenance: MOORE8_GENERATIONS_GOLLY_PROVENANCE,
  },
  {
    // Moore 8 · Generations · MCell and LifeWiki
    definitions: [
      createMoore8GenerationsDefinition('9-43-at-knight', '9:43 at Knight', '34578', '237', 4),
      createMoore8GenerationsDefinition('belzhab', 'BelZhab', '23', '23', 8),
      createMoore8GenerationsDefinition('belzhab-sediment', 'BelZhab Sediment', '23', '145678', 8),
      createMoore8GenerationsDefinition('bloomerang', 'Bloomerang', '34678', '234', 24),
      createMoore8GenerationsDefinition('bombers', 'Bombers', '24', '345', 25),
      createMoore8GenerationsDefinition('brain-6', 'Brain 6', '246', '6', 3),
      createMoore8GenerationsDefinition('burst', 'Burst', '3468', '0235678', 9),
      createMoore8GenerationsDefinition('burst-2', 'Burst II', '3468', '235678', 9),
      createMoore8GenerationsDefinition('caterpillars', 'Caterpillars', '378', '124567', 4),
      createMoore8GenerationsDefinition('chenille', 'Chenille', '24567', '05678', 6),
      createMoore8GenerationsDefinition('circuit-genesis', 'Circuit Genesis', '1234', '2345', 8),
      createMoore8GenerationsDefinition('ebb-and-flow', 'Ebb & Flow', '36', '012478', 18),
      createMoore8GenerationsDefinition('ebb-and-flow-2', 'Ebb & Flow II', '37', '012468', 18),
      createMoore8GenerationsDefinition('faders', 'Faders', '2', '2', 25),
      createMoore8GenerationsDefinition('fireworks', 'Fireworks', '13', '2', 21),
      createMoore8GenerationsDefinition('flaming-starbows', 'Flaming Starbows', '23', '347', 8),
      createMoore8GenerationsDefinition('frogs', 'Frogs', '34', '12', 3),
      createMoore8GenerationsDefinition('frozen-spirals', 'Frozen Spirals', '23', '356', 6),
      createMoore8GenerationsDefinition('glisserati', 'Glisserati', '245678', '035678', 7),
      createMoore8GenerationsDefinition('glissergy', 'Glissergy', '245678', '035678', 5),
      createMoore8GenerationsDefinition('incredible-machines', 'Incredible Machines', '2', '345', 6),
      createMoore8GenerationsDefinition('lava', 'Lava', '45678', '12345', 8),
      createMoore8GenerationsDefinition('lines', 'Lines', '458', '012345', 3),
      createMoore8GenerationsDefinition('living-on-the-edge', 'Living on the Edge', '3', '345', 6),
      createMoore8GenerationsDefinition('meteor-guns', 'Meteor Guns', '3', '01245678', 8),
      createMoore8GenerationsDefinition('nova', 'Nova', '2478', '45678', 25),
      createMoore8GenerationsDefinition('orthogo', 'OrthoGo', '2', '3', 4),
      createMoore8GenerationsDefinition('prairie-on-fire', 'Prairie on Fire', '34', '345', 6),
      createMoore8GenerationsDefinition('rainzha', 'RainZha', '23', '2', 8),
      createMoore8GenerationsDefinition('rake', 'Rake', '2678', '3467', 6),
      createMoore8GenerationsDefinition('sedimental', 'SediMental', '25678', '45678', 4),
      createMoore8GenerationsDefinition('snake', 'Snake', '25', '03467', 6),
      createMoore8GenerationsDefinition('softfreeze', 'SoftFreeze', '38', '13458', 6),
      createMoore8GenerationsDefinition('spirals', 'Spirals', '234', '2', 5),
      createMoore8GenerationsDefinition('sticks', 'Sticks', '2', '3456', 6),
      createMoore8GenerationsDefinition('swirl', 'Swirl', '34', '23', 8),
      createMoore8GenerationsDefinition('thrillgrill', 'ThrillGrill', '34', '1234', 48),
      createMoore8GenerationsDefinition('transers', 'Transers', '26', '345', 5),
      createMoore8GenerationsDefinition('transers-2', 'Transers II', '26', '0345', 6),
      createMoore8GenerationsDefinition('wanderers', 'Wanderers', '34678', '345', 5),
      createMoore8GenerationsDefinition('worms', 'Worms', '25', '3467', 6),
      createMoore8GenerationsDefinition('xtasy', 'Xtasy', '2356', '1456', 16),
    ],
    provenance: MOORE8_GENERATIONS_MCELL_LIFEWIKI_PROVENANCE,
  },
  {
    // Moore 8 · Generations · Golly notation-first additions
    definitions: [
      createMoore8GenerationsDefinition(
        'b3-s23-c3',
        'B3/S23/C3',
        '3',
        '23',
        3,
        'App description · Spaceship breeder rule',
      ),
      createMoore8GenerationsDefinition(
        'b3456-s235678-c9',
        'B3456/S235678/C9',
        '3456',
        '235678',
        9,
        'App description · p8009 gun emitting eight 3c/13 spaceships',
      ),
      createMoore8GenerationsDefinition(
        'b37-s3458-c4',
        'B37/S3458/C4',
        '37',
        '3458',
        4,
        'App description · Sawfish puffer engine',
      ),
      createMoore8GenerationsDefinition(
        'b1-s1-c5',
        'B1/S1/C5',
        '1',
        '1',
        5,
        'App description · Single-cell Flying Sierpinski growth',
      ),
      createMoore8GenerationsDefinition(
        'b2-s34568-c10',
        'B2/S34568/C10',
        '2',
        '34568',
        10,
        'App description · Block-seeded ruler growth',
      ),
    ],
    provenance: MOORE8_GENERATIONS_NOTATION_PROVENANCE,
  },
  {
    // Moore 8 · Generations · BelZhab Sediment variants (6 to 8 states, so
    // the Circuit generator's 9 to 24 states never reproduce them)
    definitions: [
      createMoore8GenerationsDefinition(
        'b23-s145678-c6',
        'B23/S145678/C6',
        '23',
        '145678',
        6,
        'App survey · Dense circuit board',
      ),
      createMoore8GenerationsDefinition(
        'b23-s145678-c7',
        'B23/S145678/C7',
        '23',
        '145678',
        7,
        'App survey · Circuit board',
      ),
      createMoore8GenerationsDefinition(
        'b23-s0145678-c8',
        'B23/S0145678/C8',
        '23',
        '0145678',
        8,
        'App survey · Circuit board with more pads',
      ),
    ],
    provenance: MOORE8_GENERATIONS_SEDIMENT_VARIANT_PROVENANCE,
  },
  {
    // Von Neumann 4 · Binary
    definitions: [
      createPresetDefinition('replicator', 'Replicator', 'von-neumann4', '13', '13', 2),
      createPresetDefinition('fredkin', 'Fredkin', 'von-neumann4', '13', '024', 2),
      createPresetDefinition('gnarl', 'Gnarl', 'von-neumann4', '1', '0', 2),
      createPresetDefinition('ulam-warburton', 'Ulam-Warburton', 'von-neumann4', '1', '01234', 2),
      createPresetDefinition('pictures', 'Pictures', 'von-neumann4', '234', '123', 2),
    ],
    provenance: VON_NEUMANN4_BINARY_PROVENANCE,
  },
  {
    // Von Neumann 4 · Generations
    definitions: [
      createPresetDefinition('cyclish', 'Cyclish', 'von-neumann4', '123', '2', 7),
      createPresetDefinition('frost-n', 'Frost N', 'von-neumann4', '1', '', 25),
      createPresetDefinition('pictures-h', 'PicturesH', 'von-neumann4', '234', '123', 9),
    ],
    provenance: VON_NEUMANN4_GENERATIONS_PROVENANCE,
  },
  {
    // Moore 24 · Named binary rules
    definitions: [
      createPresetDefinition('pigs', 'Pigs', 'moore24', '4', '10-19', 2),
      createPresetDefinition('minibugs', 'Minibugs', 'moore24', '7-8', '7-10', 2),
    ],
    provenance: MOORE24_NAMED_PROVENANCE,
  },
  {
    // Moore 24 · Binary experiments
    definitions: [
      createPresetDefinition(
        'm24-b6-7-13-14-18-19-22-s4-6-7-22-24-c2',
        'B6-7,13-14,18-19,22/S4,6-7,22-24/C2',
        'moore24',
        '6-7,13-14,18-19,22',
        '4,6-7,22-24',
        2,
        'App description · Active P38 and ship field',
      ),
      createPresetDefinition(
        'm24-b4-s1-c2',
        'B4/S1/C2',
        'moore24',
        '4',
        '1',
        2,
        'App description · Replicators and oscillators',
      ),
    ],
    provenance: MOORE24_EXPERIMENT_PROVENANCE,
  },
  {
    // Moore 24 · Generations experiments
    definitions: [
      createPresetDefinition(
        'm24-b4-s3-c5',
        'B4/S3/C5',
        'moore24',
        '4',
        '3',
        5,
        'App description · Simple stable spaceships',
      ),
      createPresetDefinition(
        'm24-b4-s2-4-c5',
        'B4/S2,4/C5',
        'moore24',
        '4',
        '2,4',
        5,
        'App description · Evolving random soups',
      ),
      createPresetDefinition(
        'm24-b1-3-5-7-9-s8-24-c40',
        'B1,3,5,7,9/S8-24/C40',
        'moore24',
        '1,3,5,7,9',
        '8-24',
        40,
        'App description · Ornamental long decay',
      ),
    ],
    provenance: MOORE24_EXPERIMENT_PROVENANCE,
  },
  {
    // Von Neumann 12 · Binary experiments
    definitions: [
      createPresetDefinition(
        'vn12-b3-s2-c2',
        'B3/S2/C2',
        'von-neumann12',
        '3',
        '2',
        2,
        'App description · Many documented ship speeds',
      ),
      createPresetDefinition(
        'vn12-b3-9-s2-c2',
        'B3,9/S2/C2',
        'von-neumann12',
        '3,9',
        '2',
        2,
        'App description · Stable ships and puffers',
      ),
    ],
    provenance: VON_NEUMANN12_EXPERIMENT_PROVENANCE,
  },
  {
    // Von Neumann 12 · Generations experiments
    definitions: [
      createPresetDefinition(
        'vn12-b3-6-11-s3-5-10-c3',
        'B3,6,11/S3,5,10/C3',
        'von-neumann12',
        '3,6,11',
        '3,5,10',
        3,
        'App description · Replicator-based gun family',
      ),
      createPresetDefinition(
        'vn12-b3-4-10-s2-5-9-c6',
        'B3-4,10/S2,5-9/C6',
        'von-neumann12',
        '3-4,10',
        '2,5-9',
        6,
        'App description · Explosive fast-ship rule',
      ),
    ],
    provenance: VON_NEUMANN12_EXPERIMENT_PROVENANCE,
  },
] as const satisfies readonly RulePresetGroup[];

export const RULE_CATALOG: readonly RuleCatalogEntry<
  '2d',
  StandardRuleNeighborhoodId
>[] = validateRuleCatalog(
  RULE_PRESET_GROUPS.flatMap((group) =>
    createRuleCatalogEntries(group.definitions, {
      getMaxNeighborCount: getRuleMaxNeighborCount,
      getTraits: getRulePresetTraits,
      instrumentId: '2d',
      provenance: group.provenance,
    }),
  ),
);

export const DEFAULT_MOORE8_RULE = toInstrumentRule(
  getRequiredRuleCatalogEntry('moore8', 'conway'),
);

export function getRuleCatalogEntries(
  neighborhoodId: StandardRuleNeighborhoodId,
) {
  return RULE_CATALOG.filter(
    (entry) => entry.neighborhoodId === neighborhoodId,
  );
}

export function findMatchingRuleCatalogEntry(
  neighborhoodId: StandardRuleNeighborhoodId,
  rule: OuterTotalisticRule,
) {
  return findCatalogEntry(
    RULE_CATALOG,
    '2d',
    neighborhoodId,
    rule,
  );
}

function createMoore8BinaryDefinition(
  id: string,
  name: string,
  birth: string,
  survival: string,
  subtitle?: string,
) {
  return createPresetDefinition(
    id,
    name,
    'moore8',
    birth,
    survival,
    2,
    subtitle,
  );
}

function createMoore8GenerationsDefinition(
  id: string,
  name: string,
  birth: string,
  survival: string,
  stateCount: number,
  subtitle?: string,
) {
  return createPresetDefinition(
    id,
    name,
    'moore8',
    birth,
    survival,
    stateCount,
    subtitle,
  );
}

function createPresetDefinition(
  id: string,
  name: string,
  neighborhoodId: StandardRuleNeighborhoodId,
  birth: string,
  survival: string,
  stateCount: number,
  subtitle?: string,
): RulePresetDefinition<StandardRuleNeighborhoodId> {
  const maxNeighborCount = getRuleMaxNeighborCount(
    neighborhoodId,
  );

  return {
    birth: parseRuleCounts(birth, maxNeighborCount),
    id,
    name,
    neighborhoodId,
    stateCount,
    subtitle,
    survival: parseRuleCounts(survival, maxNeighborCount),
  };
}

function getRulePresetTraits(
  definition: RulePresetDefinition<StandardRuleNeighborhoodId>,
) {
  switch (definition.neighborhoodId) {
    case 'moore8':
      return MOORE8_RULE_TRAITS[definition.id];
    case 'von-neumann4':
      return VON_NEUMANN4_RULE_TRAITS[definition.id];
    default:
      return undefined;
  }
}

function getRequiredRuleCatalogEntry(
  neighborhoodId: StandardRuleNeighborhoodId,
  presetId: string,
) {
  const entry = RULE_CATALOG.find(
    (candidate) => candidate.neighborhoodId === neighborhoodId
      && candidate.id === presetId,
  );

  if (entry === undefined) {
    throw new Error(
      `Missing required rule preset: ${neighborhoodId}:${presetId}.`,
    );
  }

  return entry;
}

function getRuleMaxNeighborCount(
  neighborhoodId: StandardRuleNeighborhoodId,
) {
  return getRuleNeighborhood(neighborhoodId).maxNeighborCount;
}

function toInstrumentRule(
  entry: RuleCatalogEntry<'2d', StandardRuleNeighborhoodId>,
): Moore8Rule {
  return {
    birth: [...entry.birth] as RuleNeighborCount[],
    id: entry.id,
    name: entry.name,
    stateCount: entry.stateCount,
    survival: [...entry.survival] as RuleNeighborCount[],
  };
}

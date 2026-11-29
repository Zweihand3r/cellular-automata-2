import type { VolumeNeighborhoodId } from '../state/volume/volumeTypes';
import {
  createRuleCatalogEntries,
  findMatchingRuleCatalogEntry,
  validateRuleCatalog,
  type RuleCatalogEntry,
  type RulePresetProvenance,
} from '../simulation/rules/ruleCatalog';
import {
  matchesVolumeRule,
  type VolumeRule,
} from '../simulation/volume/rules/volumeRule';
import type {
  NativeRuleProfileId,
  VolumePatternRuleProfileId,
  VolumeRuleProfileId,
} from '../simulation/rules/neighborhoodRuleRandomizer';
import {
  DEFAULT_VOLUME_RULES,
  getVolumeMaxNeighborCount,
} from './volumeDefaults';

export type VolumeRulePreset = VolumeRule & {
  id: string;
  name: string;
  neighborhoodId: VolumeNeighborhoodId;
};

const SOFTOLOGY_VOLUME_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'Softology 3D cellular automata catalog',
  sourceUrls: [
    'https://softologyblog.wordpress.com/2019/12/28/3d-cellular-automata-3/',
  ],
  tier: 'catalogued',
};

const SOFTOLOGY_ARCHIVE_VOLUME_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'Softology 2012 3D cellular automata catalog',
  sourceUrls: [
    'https://softologyblog.wordpress.com/2012/05/14/3d-cellular-automata/',
  ],
  tier: 'catalogued',
};

const RESEARCH_VOLUME_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'descriptive',
  sourceLabel: 'Published and working 3D cellular automata studies',
  sourceUrls: [
    'https://www.complex-systems.com/abstracts/v16_i04_a07/',
    'https://rithmschool.github.io/game-of-life-3d/',
    'https://iris.joshua-becker.com/lab/cellular-automaton-life-3d/',
  ],
  tier: 'community',
};

// Von Neumann 6 crystals chosen by this app's own rule survey for the
// Crystal focus, in the family of Softology's Crystal Growth 1: births from
// one neighbour plus up to two higher counts, every count surviving.
const APP_SURVEY_VOLUME_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'descriptive',
  sourceLabel: 'App survey of Von Neumann 6 crystal growth',
  sourceUrls: [
    'https://softologyblog.wordpress.com/2019/12/28/3d-cellular-automata-3/',
  ],
  tier: 'experiment',
};

// Generations bursts chosen by this app's own survey from noise seeds,
// starting from Moore 26 B34/S34/C40, found while playing with the
// instrument. Softology's 3D write-up is the reference for 3D Generations.
const APP_SURVEY_BURSTS_VOLUME_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'descriptive',
  sourceLabel: 'App survey of Volume Generations bursts',
  sourceUrls: [
    'https://softologyblog.wordpress.com/2019/12/28/3d-cellular-automata-3/',
  ],
  tier: 'experiment',
};

// Fredkin's and the Replicator's parity rules carried to 3D by this app's
// survey: the Life-like originals are B1357/S02468 and B1357/S1357.
const APP_SURVEY_FRACTAL_VOLUME_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'descriptive',
  sourceLabel: "App survey of Fredkin's parity rules in 3D",
  sourceUrls: [
    'https://en.wikipedia.org/wiki/Life-like_cellular_automaton',
  ],
  tier: 'experiment',
};

// Softology lists survival/birth/state-count/neighborhood. These presets
// preserve that published order while storing the instrument's birth mask
// before its survival mask.
// https://softologyblog.wordpress.com/2019/12/28/3d-cellular-automata-3/
const SOFTOLOGY_MOORE26_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'moore-26-generations-3d-brain',
    '3D Brain',
    'moore-26',
    [4],
    [],
  ),
  createVolumeRulePreset(
    'moore-26-generations-445',
    '445',
    'moore-26',
    [4],
    [4],
    5,
  ),
  createVolumeRulePreset(
    'moore-26-generations-amoeba',
    'Amoeba',
    'moore-26',
    [5, 6, 7, 12, 13, 15],
    rangeCounts(9, 26),
    5,
  ),
  createVolumeRulePreset(
    'moore-26-generations-architecture',
    'Architecture',
    'moore-26',
    [3],
    rangeCounts(4, 6),
  ),
  createVolumeRulePreset(
    'moore-26-generations-builder-1',
    'Builder 1',
    'moore-26',
    [4, 6, 8, 9],
    [2, 6, 9],
    10,
  ),
  createVolumeRulePreset(
    'moore-26-generations-builder-2',
    'Builder 2',
    'moore-26',
    [1],
    rangeCounts(5, 7),
  ),
  createVolumeRulePreset(
    'moore-26-generations-clouds-1',
    'Clouds 1',
    'moore-26',
    [13, 14, 17, 18, 19],
    rangeCounts(13, 26),
  ),
  createVolumeRulePreset(
    'moore-26-generations-clouds-2',
    'Clouds 2',
    'moore-26',
    [13, 14],
    rangeCounts(12, 26),
  ),
  createVolumeRulePreset(
    'moore-26-generations-construction',
    'Construction',
    'moore-26',
    [9, 10, 16, 23, 24],
    [
      ...rangeCounts(0, 2),
      4,
      ...rangeCounts(6, 11),
      ...rangeCounts(13, 17),
      ...rangeCounts(21, 26),
    ],
  ),
  createVolumeRulePreset(
    'moore-26-generations-coral',
    'Coral',
    'moore-26',
    [6, 7, 9, 12],
    rangeCounts(5, 8),
    4,
  ),
  // The source renders a period between the two count lists; it is the
  // missing survival/birth separator used by every other listed rule.
  createVolumeRulePreset(
    'moore-26-generations-expanding-shell',
    'Expanding Shell',
    'moore-26',
    [
      ...rangeCounts(6, 10),
      13,
      14,
      16,
      18,
      19,
      ...rangeCounts(22, 25),
    ],
    [6, 7, 8, 9, 11, 13, 15, 16, 18],
    5,
  ),
  createVolumeRulePreset(
    'moore-26-generations-more-structures',
    'More Structures',
    'moore-26',
    [4],
    rangeCounts(7, 26),
    4,
  ),
  createVolumeRulePreset(
    'moore-26-generations-pulse-waves',
    'Pulse Waves',
    'moore-26',
    [1, 2, 3],
    [3],
    10,
  ),
  createVolumeRulePreset(
    'moore-26-generations-pyroclastic',
    'Pyroclastic',
    'moore-26',
    [6, 7, 8],
    rangeCounts(4, 7),
    10,
  ),
  createVolumeRulePreset(
    'moore-26-generations-sample-1',
    'Sample 1',
    'moore-26',
    [5, ...rangeCounts(8, 26)],
    rangeCounts(10, 26),
    4,
  ),
  createVolumeRulePreset(
    'moore-26-generations-shells',
    'Shells',
    'moore-26',
    [3, 6, 8, 9, 11, 14, 15, 16, 17, 19, 24],
    [3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 24, 26],
    7,
  ),
  createVolumeRulePreset(
    'moore-26-generations-single-point-replication',
    'Single Point Replication',
    'moore-26',
    [1],
    [],
  ),
  createVolumeRulePreset(
    'moore-26-generations-slow-decay-1',
    'Slow Decay 1',
    'moore-26',
    rangeCounts(10, 26),
    rangeCounts(13, 26),
    3,
  ),
  createVolumeRulePreset(
    'moore-26-generations-slow-decay-2',
    'Slow Decay 2',
    'moore-26',
    rangeCounts(13, 26),
    [1, 4, 8, 11, ...rangeCounts(13, 26)],
    5,
  ),
  createVolumeRulePreset(
    'moore-26-generations-spiky-growth',
    'Spiky Growth',
    'moore-26',
    [13, 17, ...rangeCounts(20, 26)],
    [
      ...rangeCounts(0, 3),
      ...rangeCounts(7, 9),
      ...rangeCounts(11, 13),
      18,
      21,
      22,
      24,
      26,
    ],
    4,
  ),
  createVolumeRulePreset(
    'moore-26-generations-stable-structures',
    'Stable Structures',
    'moore-26',
    rangeCounts(14, 19),
    rangeCounts(13, 26),
  ),
  createVolumeRulePreset(
    'moore-26-generations-symmetry',
    'Symmetry',
    'moore-26',
    [2],
    [],
    10,
  ),
];

// Additional distinct rules from Softology's earlier 2012 3D CA catalog.
// https://softologyblog.wordpress.com/2012/05/14/3d-cellular-automata/
const SOFTOLOGY_ARCHIVE_MOORE26_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'moore-26-softology-2012-jasons-brain',
    "Jason's Brain",
    'moore-26',
    [4, 8],
    [4],
    5,
  ),
  createVolumeRulePreset(
    'moore-26-softology-2012-coral',
    'Coral (2012)',
    'moore-26',
    [6, 7, 8, 20],
    rangeCounts(4, 7),
    4,
  ),
];

// Carter Bays' published Moore-26 survival/birth rules, followed by distinct
// rules collected from other working 3D CA demonstrations and local studies.
// https://www.complex-systems.com/abstracts/v16_i04_a07/
// https://rithmschool.github.io/game-of-life-3d/
// https://iris.joshua-becker.com/lab/cellular-automaton-life-3d/
const RESEARCH_MOORE26_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'moore-26-life-4555',
    'Life 4555',
    'moore-26',
    [5],
    [4, 5],
  ),
  createVolumeRulePreset(
    'moore-26-life-5655',
    'Life 5655',
    'moore-26',
    [5],
    [5, 6],
  ),
  createVolumeRulePreset(
    'moore-26-life-5766',
    'Life 5766',
    'moore-26',
    DEFAULT_VOLUME_RULES['moore-26'].birth,
    DEFAULT_VOLUME_RULES['moore-26'].survival,
  ),
  createVolumeRulePreset(
    'moore-26-life-6855',
    'Life 6855',
    'moore-26',
    [5],
    [6, 7, 8],
  ),
  createVolumeRulePreset(
    'moore-26-life-23-5',
    'Life 23/5',
    'moore-26',
    [5],
    [2, 3],
  ),
  createVolumeRulePreset(
    'moore-26-life-25-5',
    'Life 25/5',
    'moore-26',
    [5],
    [2, 5],
  ),
  createVolumeRulePreset(
    'moore-26-life-27-5',
    'Life 27/5',
    'moore-26',
    [5],
    [2, 7],
  ),
  createVolumeRulePreset(
    'moore-26-life-35-5',
    'Life 35/5',
    'moore-26',
    [5],
    [3, 5],
  ),
  createVolumeRulePreset(
    'moore-26-life-36-5',
    'Life 36/5',
    'moore-26',
    [5],
    [3, 6],
  ),
  createVolumeRulePreset(
    'moore-26-life-37-5',
    'Life 37/5',
    'moore-26',
    [5],
    [3, 7],
  ),
  createVolumeRulePreset(
    'moore-26-life-38-5',
    'Life 38/5',
    'moore-26',
    [5],
    [3, 8],
  ),
  createVolumeRulePreset(
    'moore-26-life-4-5',
    'Life 4/5',
    'moore-26',
    [5],
    [4],
  ),
  createVolumeRulePreset(
    'moore-26-life-47-5',
    'Life 47/5',
    'moore-26',
    [5],
    [4, 7],
  ),
  createVolumeRulePreset(
    'moore-26-life-58-5',
    'Life 58/5',
    'moore-26',
    [5],
    [5, 8],
  ),
  createVolumeRulePreset(
    'moore-26-life-8-5',
    'Life 8/5',
    'moore-26',
    [5],
    [8],
  ),
  createVolumeRulePreset(
    'moore-26-life-57-6',
    'Life 57/6',
    'moore-26',
    [6],
    [5, 7],
  ),
  createVolumeRulePreset(
    'moore-26-beacons',
    'Beacons',
    'moore-26',
    [7],
    [6, 7],
  ),
  createVolumeRulePreset(
    'moore-26-stable-4-45',
    'Stable 4/4-5',
    'moore-26',
    [4],
    [4, 5],
  ),
  createVolumeRulePreset(
    'moore-26-growth-5-67',
    'Growth 5/6-7',
    'moore-26',
    [5],
    [6, 7],
  ),
  createVolumeRulePreset(
    'moore-26-complex-2-36',
    'Complex 2/3-6',
    'moore-26',
    [2],
    rangeCounts(3, 6),
  ),
  createVolumeRulePreset(
    'moore-26-light-speed-replicator',
    'Light-Speed Replicator',
    'moore-26',
    [5, 8],
    [5, 8],
  ),
  createVolumeRulePreset(
    'moore-26-life-b67-s57',
    'Life B67/S57',
    'moore-26',
    [6, 7],
    [5, 7],
  ),
  createVolumeRulePreset(
    'moore-26-life-b67-s67',
    'Life B67/S67',
    'moore-26',
    [6, 7],
    [6, 7],
  ),
  createVolumeRulePreset(
    'moore-26-branching',
    'Branching',
    'moore-26',
    [5],
    [4, 5, 6],
  ),
  createVolumeRulePreset(
    'moore-26-persistent',
    'Persistent',
    'moore-26',
    [6],
    [5, 6, 7, 8, 9],
  ),
  createVolumeRulePreset(
    'moore-26-dense-bloom',
    'Dense Bloom',
    'moore-26',
    [7],
    [6, 7, 8, 9, 10],
  ),
];

const SOFTOLOGY_VON_NEUMANN6_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'von-neumann-6-generations-crystal-growth-1',
    'Crystal Growth 1',
    'von-neumann-6',
    [1, 3],
    rangeCounts(0, 6),
  ),
  createVolumeRulePreset(
    'von-neumann-6-generations-crystal-growth-2',
    'Crystal Growth 2',
    'von-neumann-6',
    [1, 3],
    [1, 2],
    5,
  ),
  createVolumeRulePreset(
    'von-neumann-6-generations-diamond-growth',
    'Diamond Growth',
    'von-neumann-6',
    [1, 2, 3],
    [5, 6],
    7,
  ),
  createVolumeRulePreset(
    'von-neumann-6-generations-builder',
    'Von Neumann Builder',
    'von-neumann-6',
    [1, 4, 5],
    [1, 2, 3],
    5,
  ),
];

const RESEARCH_VON_NEUMANN6_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'von-neumann-6-face-life',
    'Face Life',
    'von-neumann-6',
    DEFAULT_VOLUME_RULES['von-neumann-6'].birth,
    DEFAULT_VOLUME_RULES['von-neumann-6'].survival,
  ),
  createVolumeRulePreset(
    'von-neumann-6-crystal-growth',
    'Crystal Growth',
    'von-neumann-6',
    [1],
    [1, 2],
  ),
  createVolumeRulePreset(
    'von-neumann-6-persistent',
    'Persistent',
    'von-neumann-6',
    [2],
    [2, 3, 4],
  ),
  createVolumeRulePreset(
    'von-neumann-6-pulse',
    'Pulse',
    'von-neumann-6',
    [2],
    [1],
  ),
];

// Each freezes once grown from a small centred seed. Births at 5 or 6
// neighbours never fire in these crystals (B15 and B16 grow B1's), and B126,
// B145, and B146 look like B12, B14, and B135, so they are left out.
const APP_SURVEY_VON_NEUMANN6_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'von-neumann-6-octahedron-crystal',
    'Octahedron Crystal',
    'von-neumann-6',
    [1],
    rangeCounts(0, 6),
  ),
  createVolumeRulePreset(
    'von-neumann-6-faceted-crystal',
    'Faceted Crystal',
    'von-neumann-6',
    [1, 2],
    rangeCounts(0, 6),
  ),
  createVolumeRulePreset(
    'von-neumann-6-block-crystal',
    'Block Crystal',
    'von-neumann-6',
    [1, 4],
    rangeCounts(0, 6),
  ),
  createVolumeRulePreset(
    'von-neumann-6-smooth-crystal',
    'Smooth Crystal',
    'von-neumann-6',
    [1, 2, 5],
    rangeCounts(0, 6),
  ),
  createVolumeRulePreset(
    'von-neumann-6-etched-crystal',
    'Etched Crystal',
    'von-neumann-6',
    [1, 3, 5],
    rangeCounts(0, 6),
  ),
];

// Each fires the volume in repeated bursts from noise: embers ignite into
// balls that merge, fade, and leave embers for the next burst once the
// refractory states run out. Forty states give about one burst every 40 to
// 50 steps.
const APP_SURVEY_BURSTS_MOORE26_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'moore-26-ember-bursts',
    'Ember Bursts',
    'moore-26',
    [3, 4],
    [3, 4],
    40,
  ),
  createVolumeRulePreset(
    'moore-26-breathing-bursts',
    'Breathing Bursts',
    'moore-26',
    [2, 3, 4],
    [2, 3],
    40,
  ),
  createVolumeRulePreset(
    'moore-26-ignition-bursts',
    'Ignition Bursts',
    'moore-26',
    [3, 4],
    [2],
    40,
  ),
  createVolumeRulePreset(
    'moore-26-lump-bursts',
    'Lump Bursts',
    'moore-26',
    [2],
    [4, 5, 6, 7],
    40,
  ),
];

const APP_SURVEY_BURSTS_VON_NEUMANN6_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'von-neumann-6-fuzzy-bursts',
    'Fuzzy Bursts',
    'von-neumann-6',
    [1, 2],
    [1],
    40,
  ),
  createVolumeRulePreset(
    'von-neumann-6-octahedral-bursts',
    'Octahedral Bursts',
    'von-neumann-6',
    [1, 2, 3],
    [3, 4, 5],
    40,
  ),
];

// Linear parity rules: from a small seed they grow nested, self-similar
// copies of it. In a cube world without wrap of 32, 33, 64, 65, or 128 cells
// the fronts cancel back to the seed and the fractal grows again.
const APP_SURVEY_FRACTAL_MOORE26_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'moore-26-fredkin-fractal',
    'Fredkin Fractal',
    'moore-26',
    rangeCounts(0, 12).map((index) => index * 2 + 1),
    rangeCounts(0, 13).map((index) => index * 2),
  ),
  createVolumeRulePreset(
    'moore-26-replicator-fractal',
    'Replicator Fractal',
    'moore-26',
    rangeCounts(0, 12).map((index) => index * 2 + 1),
    rangeCounts(0, 12).map((index) => index * 2 + 1),
  ),
];

const APP_SURVEY_FRACTAL_VON_NEUMANN6_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'von-neumann-6-fredkin-fractal',
    'Fredkin Fractal',
    'von-neumann-6',
    [1, 3, 5],
    [0, 2, 4, 6],
  ),
  createVolumeRulePreset(
    'von-neumann-6-replicator-fractal',
    'Replicator Fractal',
    'von-neumann-6',
    [1, 3, 5],
    [1, 3, 5],
  ),
];

export const MOORE26_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  ...SOFTOLOGY_MOORE26_VOLUME_RULE_PRESETS,
  ...SOFTOLOGY_ARCHIVE_MOORE26_VOLUME_RULE_PRESETS,
  ...RESEARCH_MOORE26_VOLUME_RULE_PRESETS,
  ...APP_SURVEY_BURSTS_MOORE26_VOLUME_RULE_PRESETS,
  ...APP_SURVEY_FRACTAL_MOORE26_VOLUME_RULE_PRESETS,
];

export const VON_NEUMANN6_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
  ...SOFTOLOGY_VON_NEUMANN6_VOLUME_RULE_PRESETS,
  ...RESEARCH_VON_NEUMANN6_VOLUME_RULE_PRESETS,
  ...APP_SURVEY_VON_NEUMANN6_VOLUME_RULE_PRESETS,
  ...APP_SURVEY_BURSTS_VON_NEUMANN6_VOLUME_RULE_PRESETS,
  ...APP_SURVEY_FRACTAL_VON_NEUMANN6_VOLUME_RULE_PRESETS,
];

export const VOLUME_RULE_PRESETS: readonly VolumeRulePreset[] = [
  ...MOORE26_VOLUME_RULE_PRESETS,
  ...VON_NEUMANN6_VOLUME_RULE_PRESETS,
];

// Research profiles tag presets with the generators that model them. The
// circuit, traces, waves, geometric, worms, and microbes profiles are tuned
// for 2D Moore 8 only, and no preset is unshaped.
export type VolumeRuleResearchProfileId =
  | Exclude<
      NativeRuleProfileId,
      | 'circuit' | 'geometric' | 'microbes' | 'traces' | 'unshaped' | 'waves'
      | 'worms'
    >
  | VolumeRuleProfileId;
// Procedural rolls may also use the unshaped profile and the Pattern
// generators (crystal-growth, bursts), which model no preset family.
export type VolumeProceduralRuleProfileId =
  | VolumeRuleResearchProfileId
  | VolumePatternRuleProfileId
  | 'unshaped';

// Look traits for Volume Patterns, separate from research profiles; tag a
// preset only for behaviour it reliably shows. `crystal`: from a small
// centred seed in Von Neumann 6 it grows a faceted crystal and holds it once
// grown (surveyed at 48³, 49³, and 64³). Crystal Growth (B1/S12) dies from a
// single cell and keeps changing from larger seeds, so it is not tagged.
// `bursts`: from noise the volume fires in repeated bursts, one per pass
// through the refractory states (surveyed at 32³ to 40³). `fractal`: from a
// small seed it grows nested copies of it and, at the loop sizes, returns to
// the seed (surveyed at 32³ to 128³).
const VOLUME_RULE_TRAITS: Partial<Record<string, readonly string[]>> = {
  'moore-26-fredkin-fractal': ['fractal'],
  'moore-26-replicator-fractal': ['fractal'],
  'von-neumann-6-fredkin-fractal': ['fractal'],
  'von-neumann-6-replicator-fractal': ['fractal'],
  'moore-26-ember-bursts': ['bursts'],
  'moore-26-breathing-bursts': ['bursts'],
  'moore-26-ignition-bursts': ['bursts'],
  'moore-26-lump-bursts': ['bursts'],
  'von-neumann-6-fuzzy-bursts': ['bursts'],
  'von-neumann-6-octahedral-bursts': ['bursts'],
  'von-neumann-6-generations-crystal-growth-1': ['crystal'],
  'von-neumann-6-octahedron-crystal': ['crystal'],
  'von-neumann-6-faceted-crystal': ['crystal'],
  'von-neumann-6-block-crystal': ['crystal'],
  'von-neumann-6-smooth-crystal': ['crystal'],
  'von-neumann-6-etched-crystal': ['crystal'],
};

const VOLUME_RULE_RESEARCH_PROFILES:
  Partial<Record<string, readonly VolumeRuleResearchProfileId[]>> = {
  'moore-26-generations-3d-brain': [
    'filament',
    'parity',
    'phoenix',
  ],
  'moore-26-life-4555': ['balanced', 'crystal'],
  'moore-26-life-5655': ['balanced', 'crystal'],
  'moore-26-life-5766': ['balanced', 'crystal'],
  'moore-26-life-6855': ['balanced', 'bloom', 'cloud', 'domain'],
  'moore-26-life-23-5': ['filament', 'maze'],
  'moore-26-life-25-5': ['filament', 'phoenix', 'sparse-geometry'],
  'moore-26-life-27-5': ['filament', 'sparse-geometry'],
  'moore-26-life-35-5': ['filament', 'maze'],
  'moore-26-life-36-5': ['maze'],
  'moore-26-life-37-5': ['filament', 'sparse-geometry'],
  'moore-26-life-38-5': ['filament'],
  'moore-26-life-4-5': ['phoenix'],
  'moore-26-life-47-5': ['filament', 'sparse-geometry'],
  'moore-26-life-58-5': ['filament', 'parity', 'sparse-geometry'],
  'moore-26-life-8-5': ['phoenix'],
  'moore-26-life-57-6': ['sparse-geometry'],
  'moore-26-beacons': ['balanced', 'crystal', 'sparse-geometry'],
  'moore-26-stable-4-45': ['balanced', 'crystal'],
  'moore-26-growth-5-67': ['bloom', 'cloud', 'domain'],
  'moore-26-complex-2-36': ['filament', 'maze'],
  'moore-26-light-speed-replicator': [
    'filament',
    'parity',
    'phoenix',
    'sparse-geometry',
  ],
  'moore-26-life-b67-s57': ['balanced', 'parity', 'sparse-geometry'],
  'moore-26-life-b67-s67': ['balanced', 'cloud', 'domain', 'parity'],
  'moore-26-branching': ['bloom', 'crystal', 'maze'],
  'moore-26-persistent': ['bloom', 'cloud', 'domain', 'maze'],
  'moore-26-dense-bloom': ['bloom', 'cloud', 'domain'],
  'moore-26-generations-445': ['balanced', 'crystal'],
  'moore-26-generations-amoeba': ['bloom', 'cloud', 'domain'],
  'moore-26-generations-architecture': [
    'balanced',
    'crystal',
    'maze',
  ],
  'moore-26-generations-builder-1': [
    'filament',
    'maze',
    'sparse-geometry',
  ],
  'moore-26-generations-builder-2': [
    'filament',
    'phoenix',
    'sparse-geometry',
  ],
  'moore-26-generations-clouds-1': ['bloom', 'cloud', 'domain'],
  'moore-26-generations-clouds-2': ['bloom', 'cloud', 'domain'],
  'moore-26-generations-construction': ['bloom', 'domain', 'maze'],
  'moore-26-generations-coral': ['balanced', 'crystal', 'filament'],
  'moore-26-generations-expanding-shell': ['bloom', 'cloud', 'domain'],
  'moore-26-generations-more-structures': ['bloom', 'domain', 'maze'],
  'moore-26-generations-pulse-waves': [
    'filament',
    'parity',
    'phoenix',
  ],
  'moore-26-generations-pyroclastic': ['bloom', 'cloud', 'domain'],
  'moore-26-generations-sample-1': ['bloom', 'cloud', 'domain'],
  'moore-26-generations-shells': [
    'filament',
    'maze',
    'sparse-geometry',
  ],
  'moore-26-generations-single-point-replication': [
    'parity',
    'phoenix',
    'sparse-geometry',
  ],
  'moore-26-generations-slow-decay-1': ['cloud', 'domain'],
  'moore-26-generations-slow-decay-2': ['cloud', 'domain', 'maze'],
  'moore-26-generations-spiky-growth': [
    'bloom',
    'filament',
    'sparse-geometry',
  ],
  'moore-26-generations-stable-structures': [
    'balanced',
    'crystal',
    'domain',
  ],
  'moore-26-generations-symmetry': ['parity', 'phoenix'],
  'moore-26-softology-2012-jasons-brain': [
    'filament',
    'parity',
    'phoenix',
  ],
  'moore-26-softology-2012-coral': [
    'balanced',
    'crystal',
    'filament',
  ],
  'von-neumann-6-face-life': [
    'balanced',
    'cloud',
    'crystal',
    'domain',
    'filament',
    'maze',
    'parity',
    'sparse-geometry',
  ],
  'von-neumann-6-crystal-growth': [
    'bloom',
    'crystal',
    'filament',
    'phoenix',
    'sparse-geometry',
  ],
  'von-neumann-6-persistent': [
    'balanced',
    'bloom',
    'cloud',
    'domain',
    'maze',
  ],
  'von-neumann-6-pulse': [
    'filament',
    'parity',
    'phoenix',
    'sparse-geometry',
  ],
  'von-neumann-6-generations-crystal-growth-1': [
    'bloom',
    'crystal',
    'filament',
  ],
  // The app-survey crystals share Crystal Growth 1's family.
  'von-neumann-6-octahedron-crystal': ['bloom', 'crystal', 'filament'],
  'von-neumann-6-faceted-crystal': ['bloom', 'crystal', 'filament'],
  'von-neumann-6-block-crystal': ['bloom', 'crystal', 'filament'],
  'von-neumann-6-smooth-crystal': ['bloom', 'crystal', 'filament'],
  'von-neumann-6-etched-crystal': ['bloom', 'crystal', 'filament'],
  'von-neumann-6-generations-crystal-growth-2': [
    'balanced',
    'crystal',
    'filament',
  ],
  'von-neumann-6-generations-diamond-growth': [
    'crystal',
    'sparse-geometry',
  ],
  'von-neumann-6-generations-builder': [
    'bloom',
    'domain',
    'maze',
  ],
};

export const VOLUME_RULE_CATALOG: readonly RuleCatalogEntry<
  '3d',
  VolumeNeighborhoodId
>[] = validateRuleCatalog([
  ...createVolumeRuleCatalogGroup(
    SOFTOLOGY_MOORE26_VOLUME_RULE_PRESETS,
    SOFTOLOGY_VOLUME_PROVENANCE,
  ),
  ...createVolumeRuleCatalogGroup(
    SOFTOLOGY_ARCHIVE_MOORE26_VOLUME_RULE_PRESETS,
    SOFTOLOGY_ARCHIVE_VOLUME_PROVENANCE,
  ),
  ...createVolumeRuleCatalogGroup(
    RESEARCH_MOORE26_VOLUME_RULE_PRESETS,
    RESEARCH_VOLUME_PROVENANCE,
  ),
  ...createVolumeRuleCatalogGroup(
    SOFTOLOGY_VON_NEUMANN6_VOLUME_RULE_PRESETS,
    SOFTOLOGY_VOLUME_PROVENANCE,
  ),
  ...createVolumeRuleCatalogGroup(
    RESEARCH_VON_NEUMANN6_VOLUME_RULE_PRESETS,
    RESEARCH_VOLUME_PROVENANCE,
  ),
  ...createVolumeRuleCatalogGroup(
    APP_SURVEY_VON_NEUMANN6_VOLUME_RULE_PRESETS,
    APP_SURVEY_VOLUME_PROVENANCE,
  ),
  ...createVolumeRuleCatalogGroup(
    APP_SURVEY_BURSTS_MOORE26_VOLUME_RULE_PRESETS,
    APP_SURVEY_BURSTS_VOLUME_PROVENANCE,
  ),
  ...createVolumeRuleCatalogGroup(
    APP_SURVEY_BURSTS_VON_NEUMANN6_VOLUME_RULE_PRESETS,
    APP_SURVEY_BURSTS_VOLUME_PROVENANCE,
  ),
  ...createVolumeRuleCatalogGroup(
    APP_SURVEY_FRACTAL_MOORE26_VOLUME_RULE_PRESETS,
    APP_SURVEY_FRACTAL_VOLUME_PROVENANCE,
  ),
  ...createVolumeRuleCatalogGroup(
    APP_SURVEY_FRACTAL_VON_NEUMANN6_VOLUME_RULE_PRESETS,
    APP_SURVEY_FRACTAL_VOLUME_PROVENANCE,
  ),
]);

export function getVolumeRuleCatalogEntries(
  neighborhoodId: VolumeNeighborhoodId,
) {
  return VOLUME_RULE_CATALOG.filter(
    (entry) => entry.neighborhoodId === neighborhoodId,
  );
}

export function findMatchingVolumeRuleCatalogEntry(
  neighborhoodId: VolumeNeighborhoodId,
  birth: readonly number[],
  stateCount: number,
  survival: readonly number[],
) {
  return findMatchingRuleCatalogEntry(
    VOLUME_RULE_CATALOG,
    '3d',
    neighborhoodId,
    {
      birth,
      stateCount,
      survival,
    },
  );
}

export function getVolumeRulePresets(
  neighborhoodId: VolumeNeighborhoodId,
) {
  return VOLUME_RULE_PRESETS.filter(
    (preset) => preset.neighborhoodId === neighborhoodId,
  );
}

export function getVolumeRuleResearchProfiles(
  presetId: string,
) {
  return VOLUME_RULE_RESEARCH_PROFILES[presetId] ?? [];
}

export function findMatchingVolumeRulePreset(
  neighborhoodId: VolumeNeighborhoodId,
  birth: readonly number[],
  stateCount: number,
  survival: readonly number[],
) {
  return getVolumeRulePresets(neighborhoodId).find(
    (preset) =>
      matchesVolumeRule(
        preset,
        {
          birth,
          stateCount,
          survival,
        },
      ),
  );
}

function createVolumeRulePreset(
  id: string,
  name: string,
  neighborhoodId: VolumeNeighborhoodId,
  birth: readonly number[],
  survival: readonly number[],
  stateCount = 2,
): VolumeRulePreset {
  return {
    birth,
    id,
    name,
    neighborhoodId,
    stateCount,
    survival,
  };
}

function createVolumeRuleCatalogGroup(
  presets: readonly VolumeRulePreset[],
  provenance: RulePresetProvenance,
) {
  return createRuleCatalogEntries(presets, {
    getMaxNeighborCount: getVolumeMaxNeighborCount,
    getTraits: (preset) => VOLUME_RULE_TRAITS[preset.id],
    instrumentId: '3d',
    provenance,
  });
}

function rangeCounts(start: number, end: number) {
  return Array.from(
    { length: Math.max(0, end - start + 1) },
    (_, index) => start + index,
  );
}

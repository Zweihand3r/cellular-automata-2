import type { LifeLikeRule, NeighborCount } from '../simulation/rules/lifeLikeRule';

export type RuleArchetypeId =
  | 'balanced'
  | 'expanding'
  | 'maze'
  | 'dense-organic'
  | 'replicating'
  | 'explosive'
  | 'settling'
  | 'mobile'
  | 'complement'
  | 'domains';

export type RuleArchetypeOption = {
  id: RuleArchetypeId;
  label: string;
};

export type RuleBehaviorCategory =
  | 'balanced-complex'
  | 'explosive-life-like'
  | 'blob-chaos'
  | 'dense-colony'
  | 'dense-expanding'
  | 'stable-fill-domain'
  | 'annealing-domain'
  | 'maze-crystallization'
  | 'replicative'
  | 'phoenix-explosive'
  | 'branching-explosive'
  | 'accumulative-growth'
  | 'settling-oscillatory'
  | 'mobile-structured'
  | 'strobing-complement'
  | 'complement-complex'
  | 'compartmentalized';

export type RuleBehaviorTag =
  | 'explosive'
  | 'replicative'
  | 'parity'
  | 'spaceship-rich'
  | 'oscillator-rich'
  | 'complement-symmetric'
  | 'block-invariant'
  | 'immortal'
  | 'smoothing'
  | 'mobile'
  | 'fast-settling'
  | 'diamond-growth'
  | 'diamond-domain';

export const RULE_ARCHETYPES: RuleArchetypeOption[] = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'expanding', label: 'Expanding' },
  { id: 'maze', label: 'Maze' },
  { id: 'dense-organic', label: 'Dense / Organic' },
  { id: 'replicating', label: 'Replicating' },
  { id: 'explosive', label: 'Explosive' },
  { id: 'settling', label: 'Settling' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'complement', label: 'Complement' },
  { id: 'domains', label: 'Domains' },
];

export const RULE_BEHAVIOR_CATEGORY_DESCRIPTIONS = {
  'balanced-complex':
    'Moderate birth and survival pressure. Supports stable structures, oscillators, moving objects, and persistent localized activity.',
  'explosive-life-like':
    'Life-like dynamics with stronger growth pressure. Structured activity commonly expands indefinitely.',
  'blob-chaos':
    'Produces dense connected bodies with unstable, deforming, merging, or splitting boundaries.',
  'dense-colony':
    'Activity favors compact masses and requires moderate or high local density to persist or expand.',
  'dense-expanding':
    'Produces thick connected matter that expands through the grid, often as branching coral or coagulating goo.',
  'stable-fill-domain':
    'Activity consolidates into stable filled regions, diamonds, stains, or bounded domains.',
  'annealing-domain':
    'Majority-like dynamics smooth noise, remove small defects, and consolidate large regions.',
  'maze-crystallization':
    'Expanding activity freezes into persistent walls, corridors, and labyrinth-like structures.',
  replicative:
    'Replication, parity behavior, or repeated spatial copying is a dominant characteristic.',
  'phoenix-explosive':
    'Cells have extremely short lifetimes but continually produce new generations of expanding activity.',
  'branching-explosive':
    'Low-neighbor births force continual branching expansion into empty space.',
  'accumulative-growth':
    'Living cells cannot die, so population grows monotonically and permanently records previous growth.',
  'settling-oscillatory':
    'Initial activity tends to shrink or settle into stable debris and recurring oscillators.',
  'mobile-structured':
    'Naturally favors spaceships, puffers, moving fragments, or other coherent mobile structures.',
  'strobing-complement':
    'Contains B0, making the empty background unstable and producing alternating or complemented background behavior.',
  'complement-complex':
    'Live and dead states have symmetric or near-symmetric dynamics while supporting complex persistent structures.',
  compartmentalized:
    'Persistent walls divide the world into enclosed regions containing isolated internal activity.',
} satisfies Record<RuleBehaviorCategory, string>;

export const RULE_BEHAVIOR_CATEGORIES = {
  conway: 'balanced-complex',
  '2x2': 'balanced-complex',
  '34-life': 'explosive-life-like',
  amoeba: 'blob-chaos',
  anneal: 'annealing-domain',
  'anti-life': 'strobing-complement',
  assimilation: 'stable-fill-domain',
  'b25-s4': 'replicative',
  bacteria: 'dense-colony',
  coagulations: 'dense-expanding',
  coral: 'dense-expanding',
  'day-and-night': 'complement-complex',
  diamoeba: 'blob-chaos',
  'dot-life': 'explosive-life-like',
  'dry-life': 'explosive-life-like',
  'eight-life': 'balanced-complex',
  flock: 'settling-oscillatory',
  fredkin: 'replicative',
  gnarl: 'branching-explosive',
  'grounded-life': 'balanced-complex',
  'high-life': 'balanced-complex',
  iceballs: 'dense-colony',
  'inverse-life': 'strobing-complement',
  'life-without-death': 'accumulative-growth',
  'live-free-or-die': 'phoenix-explosive',
  'long-life': 'settling-oscillatory',
  'majority-vote': 'annealing-domain',
  maze: 'maze-crystallization',
  'maze-with-mice': 'maze-crystallization',
  mazectric: 'maze-crystallization',
  'morley-move': 'mobile-structured',
  'oscillators-rule': 'settling-oscillatory',
  'pedestrian-life': 'balanced-complex',
  'pseudo-life': 'balanced-complex',
  replicator: 'replicative',
  seeds: 'phoenix-explosive',
  serviettes: 'phoenix-explosive',
  stains: 'stable-fill-domain',
  'star-trek': 'mobile-structured',
  'walled-cities': 'compartmentalized',
} satisfies Record<string, RuleBehaviorCategory>;

export const RULE_BEHAVIOR_TAGS = {
  '2x2': ['block-invariant'],
  '34-life': ['explosive', 'spaceship-rich', 'oscillator-rich'],
  anneal: ['complement-symmetric', 'smoothing'],
  assimilation: ['block-invariant', 'diamond-domain'],
  'b25-s4': ['explosive', 'replicative'],
  'day-and-night': ['complement-symmetric'],
  diamoeba: ['block-invariant', 'diamond-growth'],
  fredkin: ['parity', 'replicative'],
  'high-life': ['replicative'],
  'life-without-death': ['immortal'],
  'maze-with-mice': ['mobile'],
  'morley-move': ['spaceship-rich', 'fast-settling'],
  replicator: ['parity', 'replicative'],
  'star-trek': ['spaceship-rich'],
} satisfies Partial<Record<string, RuleBehaviorTag[]>>;

export const RULE_PRESETS: LifeLikeRule[] = [
  createRulePreset('conway', "Conway's Life", '3', '23'),
  createRulePreset('2x2', '2x2', '36', '125'),
  createRulePreset('34-life', '34 Life', '34', '34'),
  createRulePreset('amoeba', 'Amoeba', '357', '1358'),
  createRulePreset('anneal', 'Anneal / Vote 4/5', '4678', '35678'),
  createRulePreset('anti-life', 'AntiLife', '0123478', '01234678'),
  createRulePreset('assimilation', 'Assimilation', '345', '4567'),
  createRulePreset('b25-s4', 'B25/S4', '25', '4'),
  createRulePreset('bacteria', 'Bacteria', '34', '456'),
  createRulePreset('coagulations', 'Coagulations', '378', '235678'),
  createRulePreset('coral', 'Coral', '3', '45678'),
  createRulePreset('day-and-night', 'Day & Night', '3678', '34678'),
  createRulePreset('diamoeba', 'Diamoeba', '35678', '5678'),
  createRulePreset('dot-life', 'DotLife', '3', '023'),
  createRulePreset('dry-life', 'DryLife', '37', '23'),
  createRulePreset('eight-life', 'EightLife', '3', '238'),
  createRulePreset('flock', 'Flock', '3', '12'),
  createRulePreset('fredkin', 'Fredkin', '1357', '02468'),
  createRulePreset('gnarl', 'Gnarl', '1', '1'),
  createRulePreset('grounded-life', 'Grounded Life', '35', '23'),
  createRulePreset('high-life', 'HighLife', '36', '23'),
  createRulePreset('iceballs', 'Iceballs', '25678', '5678'),
  createRulePreset('inverse-life', 'InverseLife', '0123478', '34678'),
  createRulePreset('life-without-death', 'Life without Death', '3', '012345678'),
  createRulePreset('live-free-or-die', 'Live Free or Die', '2', '0'),
  createRulePreset('long-life', 'Long Life', '345', '5'),
  createRulePreset('majority-vote', 'Majority / Vote', '5678', '45678'),
  createRulePreset('maze', 'Maze', '3', '12345'),
  createRulePreset('maze-with-mice', 'Maze with Mice', '37', '12345'),
  createRulePreset('mazectric', 'Mazectric', '3', '1234'),
  createRulePreset('morley-move', 'Morley / Move', '368', '245'),
  createRulePreset('oscillators-rule', 'Oscillators Rule', '45', '1235'),
  createRulePreset('pedestrian-life', 'Pedestrian Life', '38', '23'),
  createRulePreset('pseudo-life', 'Pseudo Life', '357', '238'),
  createRulePreset('replicator', 'Replicator', '1357', '1357'),
  createRulePreset('seeds', 'Seeds', '2', ''),
  createRulePreset('serviettes', 'Serviettes', '234', ''),
  createRulePreset('stains', 'Stains', '3678', '235678'),
  createRulePreset('star-trek', 'Star Trek', '3', '0248'),
  createRulePreset('walled-cities', 'Walled Cities', '45678', '2345'),
];

export const DEFAULT_RULE = RULE_PRESETS[0];

function createRulePreset(
  id: string,
  name: string,
  birth: string,
  survival: string,
): LifeLikeRule {
  return {
    id,
    name,
    birth: parseNeighborCounts(birth),
    survival: parseNeighborCounts(survival),
  };
}

function parseNeighborCounts(counts: string): NeighborCount[] {
  return [...counts].map((count) => Number(count) as NeighborCount);
}

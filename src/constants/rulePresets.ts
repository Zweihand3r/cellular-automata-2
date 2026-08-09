import type { Moore8Rule, Moore8NeighborCount } from '../simulation/rules/moore8Rule';
import type { RuleNeighborhoodId } from '../simulation/rules/ruleNeighborhood';
import {
  createRuleCatalogEntries,
  findMatchingRuleCatalogEntry,
  validateRuleCatalog,
  type RuleCatalogEntry,
} from '../simulation/rules/ruleCatalog';

export type RuleArchetypeId =
  | 'balanced'
  | 'expanding'
  | 'maze'
  | 'dense'
  | 'organic'
  | 'replicative'
  | 'explosive'
  | 'geometric'
  | 'settling'
  | 'mobile'
  | 'complement'
  | 'domain';

export type RuleArchetypeOption = {
  id: RuleArchetypeId;
  label: string;
};

export type RuleBehaviorTag =
  | 'balanced'
  | 'block-invariant'
  | 'branching'
  | 'complement'
  | 'compartmentalized'
  | 'dense'
  | 'diamond-domain'
  | 'diamond-growth'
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
  | 'structured';

export const MOORE8_RULE_ARCHETYPES: RuleArchetypeOption[] = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'expanding', label: 'Expanding' },
  { id: 'maze', label: 'Maze' },
  { id: 'dense', label: 'Dense' },
  { id: 'organic', label: 'Organic' },
  { id: 'replicative', label: 'Replicating' },
  { id: 'explosive', label: 'Explosive' },
  { id: 'geometric', label: 'Geometric' },
  { id: 'settling', label: 'Settling' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'complement', label: 'Complement' },
  { id: 'domain', label: 'Domains' },
];

export const MOORE8_RULE_TAGS = {
  conway: ['balanced', 'life-like'],
  '2x2': ['balanced', 'block-invariant', 'geometric', 'structured'],
  '34-life': ['expanding', 'explosive', 'life-like', 'oscillator-rich', 'spaceship-rich'],
  amoeba: ['dense', 'organic'],
  anneal: ['complement', 'domain', 'smoothing'],
  'anti-life': ['complement', 'strobing'],
  assimilation: ['block-invariant', 'dense', 'diamond-domain', 'domain'],
  'b25-s4': ['explosive', 'replicative', 'structured'],
  bacteria: ['dense', 'organic'],
  coagulations: ['dense', 'expanding', 'organic', 'saturating'],
  coral: ['dense', 'expanding', 'saturating'],
  'day-and-night': ['balanced', 'complement'],
  diamoeba: ['block-invariant', 'dense', 'diamond-growth', 'expanding', 'organic'],
  'dot-life': ['expanding', 'explosive', 'life-like'],
  'dry-life': ['expanding', 'explosive', 'life-like'],
  'eight-life': ['balanced', 'life-like'],
  flock: ['oscillatory', 'settling'],
  fredkin: ['parity', 'replicative', 'structured'],
  gnarl: ['branching', 'explosive', 'geometric', 'structured'],
  'grounded-life': ['balanced', 'life-like'],
  'high-life': ['balanced', 'life-like', 'replicative'],
  iceballs: ['dense', 'diamond-growth', 'organic'],
  'inverse-life': ['complement', 'strobing'],
  'life-without-death': ['expanding', 'immortal', 'saturating'],
  'live-free-or-die': ['explosive', 'phoenix'],
  'long-life': ['geometric', 'oscillatory', 'settling', 'structured'],
  'majority-vote': ['dense', 'domain', 'smoothing'],
  maze: ['expanding', 'geometric', 'maze'],
  'maze-with-mice': ['expanding', 'geometric', 'maze', 'mobile'],
  mazectric: ['geometric', 'maze'],
  'morley-move': ['fast-settling', 'mobile', 'spaceship-rich', 'structured'],
  'oscillators-rule': ['oscillatory', 'settling', 'structured'],
  'pedestrian-life': ['balanced', 'life-like'],
  'pseudo-life': ['balanced', 'life-like'],
  replicator: ['geometric', 'parity', 'replicative', 'structured'],
  seeds: ['explosive', 'phoenix'],
  serviettes: ['branching', 'explosive', 'phoenix'],
  stains: ['domain', 'saturating'],
  'star-trek': ['mobile', 'spaceship-rich', 'structured'],
  'walled-cities': ['compartmentalized', 'domain', 'maze'],
} satisfies Record<string, RuleBehaviorTag[]>;

const moore8TraitsByPresetId: Partial<
  Record<string, readonly RuleBehaviorTag[]>
> = MOORE8_RULE_TAGS;

export const MOORE8_C2_RULE_PRESETS: Moore8Rule[] = [
  createC2RulePreset('conway', "Conway's Life", '3', '23'),
  createC2RulePreset('2x2', '2x2', '36', '125'),
  createC2RulePreset('34-life', '34 Life', '34', '34'),
  createC2RulePreset('amoeba', 'Amoeba', '357', '1358'),
  createC2RulePreset('anneal', 'Anneal / Vote 4/5', '4678', '35678'),
  createC2RulePreset('anti-life', 'AntiLife', '0123478', '01234678'),
  createC2RulePreset('assimilation', 'Assimilation', '345', '4567'),
  createC2RulePreset('b25-s4', 'B25/S4', '25', '4'),
  createC2RulePreset('bacteria', 'Bacteria', '34', '456'),
  createC2RulePreset('coagulations', 'Coagulations', '378', '235678'),
  createC2RulePreset('coral', 'Coral', '3', '45678'),
  createC2RulePreset('day-and-night', 'Day & Night', '3678', '34678'),
  createC2RulePreset('diamoeba', 'Diamoeba', '35678', '5678'),
  createC2RulePreset('dot-life', 'DotLife', '3', '023'),
  createC2RulePreset('dry-life', 'DryLife', '37', '23'),
  createC2RulePreset('eight-life', 'EightLife', '3', '238'),
  createC2RulePreset('flock', 'Flock', '3', '12'),
  createC2RulePreset('fredkin', 'Fredkin', '1357', '02468'),
  createC2RulePreset('gnarl', 'Gnarl', '1', '1'),
  createC2RulePreset('grounded-life', 'Grounded Life', '35', '23'),
  createC2RulePreset('high-life', 'HighLife', '36', '23'),
  createC2RulePreset('iceballs', 'Iceballs', '25678', '5678'),
  createC2RulePreset('inverse-life', 'InverseLife', '0123478', '34678'),
  createC2RulePreset('life-without-death', 'Life without Death', '3', '012345678'),
  createC2RulePreset('live-free-or-die', 'Live Free or Die', '2', '0'),
  createC2RulePreset('long-life', 'Long Life', '345', '5'),
  createC2RulePreset('majority-vote', 'Majority / Vote', '5678', '45678'),
  createC2RulePreset('maze', 'Maze', '3', '12345'),
  createC2RulePreset('maze-with-mice', 'Maze with Mice', '37', '12345'),
  createC2RulePreset('mazectric', 'Mazectric', '3', '1234'),
  createC2RulePreset('morley-move', 'Morley / Move', '368', '245'),
  createC2RulePreset('oscillators-rule', 'Oscillators Rule', '45', '1235'),
  createC2RulePreset('pedestrian-life', 'Pedestrian Life', '38', '23'),
  createC2RulePreset('pseudo-life', 'Pseudo Life', '357', '238'),
  createC2RulePreset('replicator', 'Replicator', '1357', '1357'),
  createC2RulePreset('seeds', 'Seeds', '2', ''),
  createC2RulePreset('serviettes', 'Serviettes', '234', ''),
  createC2RulePreset('stains', 'Stains', '3678', '235678'),
  createC2RulePreset('star-trek', 'Star Trek', '3', '0248'),
  createC2RulePreset('walled-cities', 'Walled Cities', '45678', '2345'),
];

// Source: Golly's Generations algorithm help and canonical examples.
// Golly writes these as S/B/C; this project presents the equivalent B/S/C.
// https://golly.sourceforge.io/Help/Algorithms/Generations.html
export const MOORE8_GENERATIONS_RULE_PRESETS: Moore8Rule[] = [
  createRulePreset('brians-brain', "Brian's Brain", '2', '', 3),
  createRulePreset('star-wars', 'Star Wars', '2', '345', 4),
  createRulePreset('banners', 'Banners', '3457', '2367', 5),
  createRulePreset('cooties', 'Cooties', '2', '23', 8),
];

export const MOORE8_RULE_PRESETS: Moore8Rule[] = [
  ...MOORE8_C2_RULE_PRESETS,
  ...MOORE8_GENERATIONS_RULE_PRESETS,
];

export const DEFAULT_MOORE8_RULE = MOORE8_C2_RULE_PRESETS[0];

const MOORE8_C2_CATALOG_SEEDS = addMoore8Neighborhood(
  MOORE8_C2_RULE_PRESETS,
);
const MOORE8_GENERATIONS_CATALOG_SEEDS = addMoore8Neighborhood(
  MOORE8_GENERATIONS_RULE_PRESETS,
);

export const TWO_DIMENSIONAL_RULE_CATALOG: readonly RuleCatalogEntry<
  '2d',
  RuleNeighborhoodId
>[] = validateRuleCatalog([
  ...createRuleCatalogEntries(MOORE8_C2_CATALOG_SEEDS, {
    getMaxNeighborCount: () => 8,
    getTraits: (preset) => moore8TraitsByPresetId[preset.id],
    instrumentId: '2d',
    provenance: {
      nameOrigin: 'documented',
      sourceLabel: 'LifeWiki Life-like rule catalog',
      sourceUrls: [
        'https://conwaylife.com/wiki/List_of_Life-like_cellular_automata',
      ],
      tier: 'catalogued',
    },
  }),
  ...createRuleCatalogEntries(MOORE8_GENERATIONS_CATALOG_SEEDS, {
    getMaxNeighborCount: () => 8,
    instrumentId: '2d',
    provenance: {
      nameOrigin: 'documented',
      sourceLabel: 'Golly Generations examples',
      sourceUrls: [
        'https://golly.sourceforge.io/Help/Algorithms/Generations.html',
      ],
      tier: 'catalogued',
    },
  }),
]);

export function getTwoDimensionalRuleCatalogEntries(
  neighborhoodId: RuleNeighborhoodId,
) {
  return TWO_DIMENSIONAL_RULE_CATALOG.filter(
    (entry) => entry.neighborhoodId === neighborhoodId,
  );
}

export function findMatchingTwoDimensionalRuleCatalogEntry(
  neighborhoodId: RuleNeighborhoodId,
  rule: Moore8Rule,
) {
  return findMatchingRuleCatalogEntry(
    TWO_DIMENSIONAL_RULE_CATALOG,
    '2d',
    neighborhoodId,
    rule,
  );
}

function createC2RulePreset(
  id: string,
  name: string,
  birth: string,
  survival: string,
) {
  return createRulePreset(id, name, birth, survival, 2);
}

function createRulePreset(
  id: string,
  name: string,
  birth: string,
  survival: string,
  stateCount: number,
): Moore8Rule {
  return {
    id,
    name,
    birth: parseNeighborCounts(birth),
    stateCount,
    survival: parseNeighborCounts(survival),
  };
}

function parseNeighborCounts(counts: string): Moore8NeighborCount[] {
  return [...counts].map((count) => Number(count) as Moore8NeighborCount);
}

function addMoore8Neighborhood(presets: readonly Moore8Rule[]) {
  return presets.map((preset) => ({
    ...preset,
    neighborhoodId: 'moore8' as const,
  }));
}

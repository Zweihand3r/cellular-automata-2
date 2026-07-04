import {
  RULE_BEHAVIOR_CATEGORIES,
  RULE_BEHAVIOR_TAGS,
  RULE_PRESETS,
  type RuleArchetypeId,
  type RuleBehaviorCategory,
  type RuleBehaviorTag,
} from '../../constants/rulePresets';
import { choose } from '../../utilities/randomUtils';
import type { LifeLikeRule } from './lifeLikeRule';

type RuleArchetypeCriteria = {
  categories?: RuleBehaviorCategory[];
  tags?: RuleBehaviorTag[];
};

const archetypeCriteria: Record<RuleArchetypeId, RuleArchetypeCriteria> = {
  balanced: {
    categories: ['balanced-complex'],
  },
  expanding: {
    categories: [
      'explosive-life-like',
      'dense-expanding',
      'accumulative-growth',
    ],
  },
  maze: {
    categories: ['maze-crystallization'],
  },
  'dense-organic': {
    categories: [
      'blob-chaos',
      'dense-colony',
    ],
  },
  replicating: {
    categories: ['replicative'],
    tags: ['replicative', 'parity'],
  },
  explosive: {
    categories: [
      'phoenix-explosive',
      'branching-explosive',
    ],
    tags: ['explosive'],
  },
  settling: {
    categories: ['settling-oscillatory'],
    tags: ['fast-settling', 'oscillator-rich'],
  },
  mobile: {
    categories: ['mobile-structured'],
    tags: ['mobile', 'spaceship-rich'],
  },
  complement: {
    categories: [
      'strobing-complement',
      'complement-complex',
    ],
    tags: ['complement-symmetric'],
  },
  domains: {
    categories: [
      'stable-fill-domain',
      'annealing-domain',
      'compartmentalized',
    ],
    tags: ['smoothing', 'diamond-domain', 'diamond-growth'],
  },
};

const categoryByPresetId: Partial<Record<string, RuleBehaviorCategory>> =
  RULE_BEHAVIOR_CATEGORIES;
const tagsByPresetId: Partial<Record<string, RuleBehaviorTag[]>> = RULE_BEHAVIOR_TAGS;

export function createRandomLifeLikeRule(archetype?: RuleArchetypeId): LifeLikeRule {
  const presets = archetype
    ? getPresetsForArchetype(archetype)
    : RULE_PRESETS;

  return choose(presets.length > 0 ? presets : RULE_PRESETS) ?? RULE_PRESETS[0];
}

function getPresetsForArchetype(archetype: RuleArchetypeId) {
  const criteria = archetypeCriteria[archetype];

  if (!criteria) {
    return RULE_PRESETS;
  }

  return RULE_PRESETS.filter((preset) => matchesCriteria(preset, criteria));
}

function matchesCriteria(preset: LifeLikeRule, criteria: RuleArchetypeCriteria) {
  const category = categoryByPresetId[preset.id];
  const tags = tagsByPresetId[preset.id] ?? [];

  return (
    (category !== undefined && criteria.categories?.includes(category)) ||
    tags.some((tag) => criteria.tags?.includes(tag))
  );
}

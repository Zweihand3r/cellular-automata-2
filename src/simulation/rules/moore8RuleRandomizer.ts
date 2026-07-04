import {
  MOORE8_RULE_TAGS,
  MOORE8_RULE_PRESETS,
  type RuleArchetypeId,
  type RuleBehaviorTag,
} from '../../constants/rulePresets';
import { choose } from '../../utilities/randomUtils';
import type { Moore8Rule } from './moore8Rule';

type RuleTagQuery = {
  includeAny?: RuleBehaviorTag[];
  excludeAny?: RuleBehaviorTag[];
};

const archetypeQueries: Record<RuleArchetypeId, RuleTagQuery> = {
  balanced: { includeAny: ['balanced'] },
  complement: { includeAny: ['complement'] },
  dense: { includeAny: ['dense'] },
  domain: { includeAny: ['domain'] },
  expanding: { includeAny: ['expanding'] },
  explosive: { includeAny: ['explosive'] },
  geometric: { includeAny: ['geometric'] },
  maze: { includeAny: ['maze'] },
  mobile: { includeAny: ['mobile'] },
  organic: { includeAny: ['organic'] },
  replicative: { includeAny: ['replicative'] },
  settling: { includeAny: ['settling'] },
};

const tagsByPresetId: Partial<Record<string, RuleBehaviorTag[]>> = MOORE8_RULE_TAGS;

export function createRandomMoore8Rule(archetype?: RuleArchetypeId): Moore8Rule {
  const presets = archetype
    ? getPresetsForArchetype(archetype)
    : MOORE8_RULE_PRESETS;

  return choose(presets.length > 0 ? presets : MOORE8_RULE_PRESETS) ?? MOORE8_RULE_PRESETS[0];
}

export function createRandomStructuredMoore8Rule(): Moore8Rule {
  const presets = getPresetsForTagQuery({
    includeAny: ['structured'],
    excludeAny: [
      'complement',
      'dense',
      'immortal',
      'organic',
      'saturating',
      'strobing',
    ],
  });

  return choose(presets.length > 0 ? presets : MOORE8_RULE_PRESETS) ?? MOORE8_RULE_PRESETS[0];
}

function getPresetsForArchetype(archetype: RuleArchetypeId) {
  const query = archetypeQueries[archetype];

  if (!query) {
    return MOORE8_RULE_PRESETS;
  }

  return getPresetsForTagQuery(query);
}

function getPresetsForTagQuery(query: RuleTagQuery) {
  return MOORE8_RULE_PRESETS.filter((preset) => matchesTagQuery(preset, query));
}

function matchesTagQuery(preset: Moore8Rule, query: RuleTagQuery) {
  const tags = tagsByPresetId[preset.id] ?? [];
  const includesAny = query.includeAny === undefined ||
    query.includeAny.some((tag) => tags.includes(tag));
  const excludesAny = query.excludeAny?.some((tag) => tags.includes(tag)) ?? false;

  return includesAny && !excludesAny;
}

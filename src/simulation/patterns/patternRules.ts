import { EXTENDED_RULE_PRESET_GROUPS } from '../../constants/extendedRulePresets';
import { RULE_CATALOG } from '../../constants/rulePresets';
import type { PatternDefinition } from '../../constants/patterns/patternDefinitions';
import {
  createRulePresetSource,
  getRuleCatalogEntryKey,
  normalizeOuterTotalisticRule,
  type OuterTotalisticRule,
  type RulePresetSource,
} from '../rules/ruleCatalog';
import {
  getRuleNeighborhood,
  getRuleNeighborhoodId,
  matchesRuleNeighborhoodOffsets,
  RULE_NEIGHBORHOOD_OFFSETS,
  type RuleNeighborhoodMask,
  type RuleNeighborhoodOffset,
  type StandardRuleNeighborhoodId,
} from '../rules/ruleNeighborhood';

export type PatternDocumentedRule = OuterTotalisticRule & {
  key: string;
  maxNeighborCount: number;
  name: string;
  neighborhoodLabel: string;
  neighborhoodOffsets: readonly RuleNeighborhoodOffset[];
  presetSource: RulePresetSource<StandardRuleNeighborhoodId> | null;
};

const documentedRules = new Map<string, PatternDocumentedRule>([
  ...RULE_CATALOG.map((entry) => {
    const neighborhood = getRuleNeighborhood(entry.neighborhoodId);

    return [
      getRuleCatalogEntryKey(entry),
      {
        birth: entry.birth,
        key: getRuleCatalogEntryKey(entry),
        maxNeighborCount: entry.maxNeighborCount,
        name: entry.name,
        neighborhoodLabel: neighborhood.label,
        neighborhoodOffsets: RULE_NEIGHBORHOOD_OFFSETS[entry.neighborhoodId],
        presetSource: createRulePresetSource(entry),
        stateCount: entry.stateCount,
        survival: entry.survival,
      },
    ] as const;
  }),
  ...EXTENDED_RULE_PRESET_GROUPS.flatMap((group) => (
    group.presets.map((preset) => {
      const key = `2d:${group.id}:${preset.id}`;

      return [
        key,
        {
          birth: preset.birth,
          key,
          maxNeighborCount: group.neighborhoodOffsets.length,
          name: preset.name,
          neighborhoodLabel: group.label,
          neighborhoodOffsets: group.neighborhoodOffsets,
          presetSource: null,
          stateCount: preset.stateCount,
          survival: preset.survival,
        },
      ] as const;
    })
  )),
]);

export function getPatternDocumentedRule(
  definition: Pick<PatternDefinition, 'name' | 'ruleKey' | 'capturedRule'>,
): PatternDocumentedRule {
  if (definition.capturedRule) {
    const rule = definition.capturedRule;
    const normalizedRule = normalizeOuterTotalisticRule(rule, rule.neighborhoodOffsets.length);

    for (const namedRule of documentedRules.values()) {
      if (namedRule.stateCount === normalizedRule.stateCount
        && matchesCounts(namedRule.birth, normalizedRule.birth)
        && matchesCounts(namedRule.survival, normalizedRule.survival)
        && matchesRuleNeighborhoodOffsets(namedRule.neighborhoodOffsets, rule.neighborhoodOffsets)) {
        return namedRule;
      }
    }

    const neighborhoodId = getRuleNeighborhoodId({ offsets: rule.neighborhoodOffsets });
    return {
      ...normalizedRule, key: definition.ruleKey, name: 'Custom',
      maxNeighborCount: rule.neighborhoodOffsets.length,
      neighborhoodLabel: getRuleNeighborhood(neighborhoodId).label,
      neighborhoodOffsets: rule.neighborhoodOffsets,
      presetSource: null,
    };
  }
  const rule = documentedRules.get(definition.ruleKey);

  if (!rule) {
    throw new Error(
      `Pattern ${definition.name} references unknown rule ${definition.ruleKey}.`,
    );
  }

  return rule;
}

export function matchesPatternDocumentedRule(
  definition: Pick<PatternDefinition, 'name' | 'ruleKey' | 'capturedRule'>,
  activeRule: OuterTotalisticRule,
  activeNeighborhoodMask: RuleNeighborhoodMask,
) {
  const documentedRule = getPatternDocumentedRule(definition);

  if (!matchesRuleNeighborhoodOffsets(
    activeNeighborhoodMask.offsets,
    documentedRule.neighborhoodOffsets,
  )) {
    return false;
  }

  try {
    const normalizedActiveRule = normalizeOuterTotalisticRule(
      activeRule,
      documentedRule.maxNeighborCount,
    );

    return documentedRule.stateCount === normalizedActiveRule.stateCount
      && matchesCounts(documentedRule.birth, normalizedActiveRule.birth)
      && matchesCounts(documentedRule.survival, normalizedActiveRule.survival);
  } catch {
    return false;
  }
}

function matchesCounts(
  leftCounts: readonly number[],
  rightCounts: readonly number[],
) {
  return leftCounts.length === rightCounts.length
    && leftCounts.every(
      (count, index) => count === rightCounts[index],
    );
}

import { EXTENDED_RULE_PRESET_GROUPS } from '../../constants/extendedRulePresets';
import { RULE_CATALOG } from '../../constants/rulePresets';
import type { PatternDefinition } from '../../constants/patterns/patternDefinitions';
import {
  createRulePresetSource,
  getRuleCatalogEntryKey,
  type OuterTotalisticRule,
  type RulePresetSource,
} from '../rules/ruleCatalog';
import {
  getRuleNeighborhood,
  RULE_NEIGHBORHOOD_OFFSETS,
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
  definition: Pick<PatternDefinition, 'name' | 'ruleKey'>,
) {
  const rule = documentedRules.get(definition.ruleKey);

  if (!rule) {
    throw new Error(
      `Pattern ${definition.name} references unknown rule ${definition.ruleKey}.`,
    );
  }

  return rule;
}

import { EXTENDED_RULE_PRESET_GROUPS } from '../../../../constants/extendedRulePresets';
import { RULE_CATALOG } from '../../../../constants/rulePresets';
import type {
  PatternDefinition,
  PatternTag,
} from '../../../../constants/patterns/patternDefinitions';
import { getRuleCatalogEntryKey } from '../../../../simulation/rules/ruleCatalog';
import { getRuleNeighborhood } from '../../../../simulation/rules/ruleNeighborhood';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';

export type PatternRulePresentation = {
  name: string;
  neighborhood: string;
  notation: string;
};

const patternRules = new Map<string, PatternRulePresentation>([
  ...RULE_CATALOG.map((entry) => {
    const neighborhood = getRuleNeighborhood(entry.neighborhoodId);

    return [
      getRuleCatalogEntryKey(entry),
      {
        name: entry.name,
        neighborhood: neighborhood.label,
        notation: formatRuleNotation(entry, {
          maxNeighborCount: entry.maxNeighborCount,
        }),
      },
    ] as const;
  }),
  ...EXTENDED_RULE_PRESET_GROUPS.flatMap((group) => (
    group.presets.map((preset) => [
      `2d:${group.id}:${preset.id}`,
      {
        name: preset.name,
        neighborhood: group.label,
        notation: formatRuleNotation(preset, {
          maxNeighborCount: group.neighborhoodOffsets.length,
        }),
      },
    ] as const)
  )),
]);

export function getPatternRulePresentation(
  definition: PatternDefinition,
): PatternRulePresentation {
  return patternRules.get(definition.ruleKey) ?? {
    name: 'Documented rule',
    neighborhood: 'Documented neighborhood',
    notation: definition.ruleKey,
  };
}

export function formatPatternSummary(definition: PatternDefinition) {
  return [
    definition.tags.map(formatPatternTag).join(', '),
    definition.period === undefined ? undefined : `p${definition.period}`,
  ].filter(Boolean).join(' \u00b7 ');
}

export function formatPatternTag(tag: PatternTag) {
  return tag
    .split('-')
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(' ');
}

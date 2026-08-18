import type {
  PatternCategory,
  PatternDefinition,
  PatternTag,
} from '../../../../constants/patterns/patternDefinitions';
import { getPatternDocumentedRule } from '../../../../simulation/patterns/patternRules';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';

export type PatternRulePresentation = {
  name: string;
  neighborhood: string;
  notation: string;
};

export function getPatternRulePresentation(
  definition: PatternDefinition,
): PatternRulePresentation {
  const rule = getPatternDocumentedRule(definition);

  return {
    name: rule.name,
    neighborhood: rule.neighborhoodLabel,
    notation: formatRuleNotation(rule, {
      maxNeighborCount: rule.maxNeighborCount,
    }),
  };
}

export function formatPatternSummary(definition: PatternDefinition) {
  return [
    formatPatternCategory(definition.category),
    ...(definition.tags?.map(formatPatternTag) ?? []),
    definition.period === undefined ? undefined : `p${definition.period}`,
  ].filter(Boolean).join(' \u00b7 ');
}

export function formatPatternCategory(category: PatternCategory) {
  return formatPatternTaxonomyLabel(category);
}

export function formatPatternTag(tag: PatternTag) {
  return formatPatternTaxonomyLabel(tag);
}

function formatPatternTaxonomyLabel(value: string) {
  return value
    .split('-')
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(' ');
}

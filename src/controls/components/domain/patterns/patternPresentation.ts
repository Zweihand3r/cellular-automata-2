import type {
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

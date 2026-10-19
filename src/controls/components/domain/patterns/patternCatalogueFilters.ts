import {
  PATTERN_DEFINITIONS,
  type PatternCatalogueDefinition,
  type PatternCategory,
  type PatternId,
  type PatternTag,
} from '../../../../constants/patterns/patternDefinitions';
import {
  getPatternDocumentedRule,
  matchesPatternDocumentedRule,
} from '../../../../simulation/patterns/patternRules';
import type { OuterTotalisticRule } from '../../../../simulation/rules/ruleCatalog';
import type { RuleNeighborhoodMask } from '../../../../simulation/rules/ruleNeighborhood';
import type {
  PatternCatalogueCollectionFilter,
  PatternCatalogueRuleFilter,
  PatternCatalogueStateFilter,
} from '../../../../state/usePatternCatalogueStore';
import {
  formatPatternCategory,
  formatPatternSummary,
  formatPatternTag,
  getPatternRulePresentation,
} from './patternPresentation';

export type PatternCatalogueFilters = {
  category: PatternCategory | 'all';
  collection: PatternCatalogueCollectionFilter;
  favoritePatternIds: readonly PatternId[];
  query: string;
  recentPatternIds: readonly PatternId[];
  rule: PatternCatalogueRuleFilter;
  selectedTags: readonly PatternTag[];
  states: PatternCatalogueStateFilter;
};

export function filterPatternDefinitions(
  filters: PatternCatalogueFilters,
  activeRule: OuterTotalisticRule,
  activeNeighborhoodMask: RuleNeighborhoodMask,
  definitions: readonly PatternCatalogueDefinition[] = PATTERN_DEFINITIONS,
): PatternCatalogueDefinition[] {
  const queryTerms = normalizeSearchTerms(filters.query);

  return getCollectionDefinitions(filters, definitions).filter((definition) => {
    if (filters.category !== 'all'
      && definition.category !== filters.category) {
      return false;
    }

    if (filters.selectedTags.length > 0
      && !filters.selectedTags.some((tag) => definition.tags?.includes(tag))) {
      return false;
    }

    if (filters.rule === 'current'
      && !matchesPatternDocumentedRule(
        definition,
        activeRule,
        activeNeighborhoodMask,
      )) {
      return false;
    }

    const documentedRule = getPatternDocumentedRule(definition);
    const isMultistate = documentedRule.stateCount > 2;

    if ((filters.states === 'binary' && isMultistate)
      || (filters.states === 'multistate' && !isMultistate)) {
      return false;
    }

    return queryTerms.length === 0
      || matchesPatternSearch(definition, queryTerms);
  });
}

export function countActivePatternFilters(
  filters: Pick<
    PatternCatalogueFilters,
    'category' | 'collection' | 'rule' | 'selectedTags' | 'states'
  >,
) {
  return Number(filters.category !== 'all')
    + Number(filters.collection !== 'all')
    + Number(filters.rule !== 'any')
    + Number(filters.states !== 'any')
    + filters.selectedTags.length;
}

function getCollectionDefinitions({
  collection,
  favoritePatternIds,
  recentPatternIds,
}: Pick<
  PatternCatalogueFilters,
  'collection' | 'favoritePatternIds' | 'recentPatternIds'
>, definitions: readonly PatternCatalogueDefinition[]) {
  if (collection === 'recent') {
    const byId = new Map(definitions.map((definition) => [definition.id, definition]));
    return recentPatternIds.flatMap((id) => byId.has(id) ? [byId.get(id)!] : []);
  }

  if (collection === 'favorites') {
    const favoriteIds = new Set(favoritePatternIds);

    return definitions.filter((definition) => (
      favoriteIds.has(definition.id)
    ));
  }

  return [...definitions];
}

function matchesPatternSearch(
  definition: PatternCatalogueDefinition,
  queryTerms: readonly string[],
) {
  const rule = getPatternRulePresentation(definition);
  const searchableText = [
    definition.name,
    definition.credit,
    definition.category,
    formatPatternCategory(definition.category),
    definition.tags?.join(' '),
    definition.tags?.map(formatPatternTag).join(' '),
    formatPatternSummary(definition),
    rule.name,
    rule.neighborhood,
    rule.notation,
  ].filter(Boolean).join(' ').toLocaleLowerCase();

  return queryTerms.every((term) => searchableText.includes(term));
}

function normalizeSearchTerms(query: string) {
  return query
    .trim()
    .toLocaleLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

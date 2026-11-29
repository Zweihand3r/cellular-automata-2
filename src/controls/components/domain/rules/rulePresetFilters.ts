import type {
  RuleCatalogEntry,
  RulePresetProvenanceTier,
  RuleStateFamily,
} from '../../../../simulation/rules/ruleCatalog';
import { hasFlashingZeroNeighborBirth } from '../../../../simulation/rules/ruleSafety';
import { matchesSelectSearch } from '../../ui/select/selectOptionModel';
import { getRulePresetSearchText } from './ruleControlOptions';

export type RulePresetFilters = {
  family: 'all' | RuleStateFamily;
  hideFlashing: boolean;
  /** Any of these origins; none selected means every origin. */
  origins: readonly RulePresetProvenanceTier[];
  /** Every one of these traits. */
  traits: readonly string[];
};

export const DEFAULT_RULE_PRESET_FILTERS: RulePresetFilters = {
  family: 'all',
  hideFlashing: false,
  origins: [],
  traits: [],
};

export const RULE_PRESET_ORIGIN_OPTIONS: readonly {
  id: RulePresetProvenanceTier;
  label: string;
}[] = [
  { id: 'catalogued', label: 'Catalogued' },
  { id: 'community', label: 'Community' },
  { id: 'experiment', label: 'App survey' },
];

export function countActiveRulePresetFilters(filters: RulePresetFilters) {
  return Number(filters.family !== 'all')
    + Number(filters.hideFlashing)
    + filters.origins.length
    + filters.traits.length;
}

export function formatRuleTrait(trait: string) {
  const words = trait.replace(/-/g, ' ');

  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function filterRulePresetEntries<Entry extends RuleCatalogEntry>(
  entries: readonly Entry[],
  query: string,
  filters: RulePresetFilters,
) {
  return entries.filter((entry) => (
    (filters.family === 'all' || entry.stateFamily === filters.family)
    && (
      filters.origins.length === 0
      || filters.origins.includes(entry.provenance.tier)
    )
    && filters.traits.every((trait) => entry.traits?.includes(trait))
    && !(
      filters.hideFlashing
      && hasFlashingZeroNeighborBirth(entry, entry.maxNeighborCount)
    )
    && matchesSelectSearch(`${entry.name} ${getRulePresetSearchText(entry)}`, query)
  ));
}

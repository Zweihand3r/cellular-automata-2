import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { getRuleCatalogEntries } from '../../../../constants/rulePresets';
import { matchesRuleCatalogEntry } from '../../../../simulation/rules/ruleCatalog';
import {
  getRuleNeighborhoodId,
  getRuleNeighborhood,
  isStandardRuleNeighborhoodId,
  RULE_NEIGHBORHOODS,
} from '../../../../simulation/rules/ruleNeighborhood';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';
import { hasFlashingZeroNeighborBirth } from '../../../../simulation/rules/ruleSafety';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { ControlOverrideNote } from '../../layout/ControlOverrideNote';
import { Button } from '../../ui/Button';
import { TextInput, TextInputAction } from '../../ui/TextInput';
import {
  createInstrumentRulePreset,
  createInstrumentRulePresetSource,
  RULE_PRESET_FAMILY_GROUPS,
  sortRulePresetEntries,
  type RulePresetCatalogSource,
} from './ruleControlOptions';
import { ZERO_NEIGHBOR_BIRTH_CAUTION } from './ruleCautions';
import { RulePresetFilterPopover } from './RulePresetFilterPopover';
import { RulePresetGroups } from './RulePresetGroups';
import {
  DEFAULT_RULE_PRESET_FILTERS,
  filterRulePresetEntries,
  type RulePresetFilters,
} from './rulePresetFilters';
import './RulePresetList.css';

/** The source is chosen in the Presets section header (RulePresetSourceSelect). */
export function RulePresetList({
  source: selectedSource,
}: {
  source: RulePresetCatalogSource;
}) {
  const currentRule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const rulePresetSource = useInstrumentStore(
    (state) => state.rulePresetSource,
  );
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);
  const activeNeighborhoodId = getRuleNeighborhoodId(ruleNeighborhoodMask);
  // Search and filters last while this screen stays open.
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<RulePresetFilters>(
    DEFAULT_RULE_PRESET_FILTERS,
  );
  const sourceEntries = getEntriesForSource(
    selectedSource,
    activeNeighborhoodId,
  );
  const entries = filterRulePresetEntries(sourceEntries, query, filters);
  const hasNoMatches = sourceEntries.length > 0 && entries.length === 0;
  const hasCustomCurrentSource = selectedSource === 'current'
    && !isStandardRuleNeighborhoodId(activeNeighborhoodId);
  const presetGroups = RULE_PRESET_FAMILY_GROUPS.flatMap((group) => {
    const familyEntries = sortRulePresetEntries(
      entries.filter((entry) => entry.stateFamily === group.id),
    );

    return familyEntries.length === 0
      ? []
      : [{
          id: group.id,
          label: group.label,
          items: familyEntries.map((entry) => {
            const sourceNeighborhood = getRuleNeighborhood(
              entry.neighborhoodId,
            );
            const hasMatchingSource = rulePresetSource?.id === entry.id
              && rulePresetSource.neighborhoodId === entry.neighborhoodId;

            return {
              cautionMessage: hasFlashingZeroNeighborBirth(
                entry,
                entry.maxNeighborCount,
              )
                ? ZERO_NEIGHBOR_BIRTH_CAUTION.message
                : undefined,
              id: `${entry.neighborhoodId}:${entry.id}`,
              isActive: hasMatchingSource && matchesRuleCatalogEntry(
                entry,
                '2d',
                entry.neighborhoodId,
                currentRule,
              ),
              name: entry.name,
              notation: formatRuleNotation(entry, {
                maxNeighborCount: sourceNeighborhood.maxNeighborCount,
              }),
              onSelect: () => selectRulePreset(
                createInstrumentRulePreset(entry),
                createInstrumentRulePresetSource(entry),
              ),
              prefixLabel: selectedSource !== 'current'
                ? sourceNeighborhood.notationLabel
                : undefined,
              prefixTitle: selectedSource !== 'current'
                ? `Documented for ${sourceNeighborhood.label}.`
                : undefined,
              subtitle: entry.subtitle,
            };
          }),
        }];
  });

  return (
    <div className="rule-preset-browser">
      <div className="rule-preset-search-row">
        <TextInput
          type="search"
          aria-label="Search rule presets"
          icon={<Search />}
          inlineAction={query ? (
            <TextInputAction
              aria-label="Clear search"
              icon={<X />}
              onClick={() => setQuery('')}
            />
          ) : undefined}
          placeholder="Name, B/S/C, or trait"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
        <RulePresetFilterPopover
          entries={sourceEntries}
          filters={filters}
          onChange={setFilters}
        />
      </div>

      {hasCustomCurrentSource && (
        <ControlOverrideNote>
          Custom neighborhood masks do not have their own presets. Choose
          another source in the Presets header to browse presets without
          replacing the active mask.
        </ControlOverrideNote>
      )}

      {selectedSource !== 'current' && (
        <ControlOverrideNote>
          Preset names describe their documented source neighborhood. Applying
          one changes B/S/C only; behavior may differ with the active mask.
        </ControlOverrideNote>
      )}

      {hasNoMatches ? (
        <div className="rule-preset-empty">
          <p>No presets match.</p>
          <Button
            onClick={() => {
              setQuery('');
              setFilters(DEFAULT_RULE_PRESET_FILTERS);
            }}
          >
            Clear search and filters
          </Button>
        </div>
      ) : (
        <RulePresetGroups groups={presetGroups} />
      )}
    </div>
  );
}

function getEntriesForSource(
  source: RulePresetCatalogSource,
  activeNeighborhoodId: ReturnType<typeof getRuleNeighborhoodId>,
) {
  if (source === 'any') {
    return RULE_NEIGHBORHOODS.flatMap((neighborhood) =>
      getRuleCatalogEntries(neighborhood.id),
    );
  }

  if (source === 'current') {
    return isStandardRuleNeighborhoodId(activeNeighborhoodId)
      ? getRuleCatalogEntries(activeNeighborhoodId)
      : [];
  }

  return getRuleCatalogEntries(source);
}

import { useState } from 'react';
import { getRuleCatalogEntries } from '../../../../constants/rulePresets';
import { matchesRuleCatalogEntry } from '../../../../simulation/rules/ruleCatalog';
import {
  getRuleNeighborhoodId,
  getRuleNeighborhood,
  isStandardRuleNeighborhoodId,
  RULE_NEIGHBORHOODS,
  type StandardRuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';
import { hasZeroNeighborBirth } from '../../../../simulation/rules/ruleSafety';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { ControlOverrideNote } from '../../layout/ControlOverrideNote';
import { Select, type SelectOption } from '../../ui/Select';
import {
  createInstrumentRulePreset,
  createInstrumentRulePresetSource,
  RULE_PRESET_FAMILY_GROUPS,
  sortRulePresetEntries,
} from './ruleControlOptions';
import { ZERO_NEIGHBOR_BIRTH_CAUTION } from './ruleCautions';
import { RulePresetListView } from './RulePresetListView';
import './RulePresetList.css';

type RulePresetCatalogSource =
  | 'current'
  | 'any'
  | StandardRuleNeighborhoodId;

const RULE_PRESET_SOURCE_OPTIONS: readonly SelectOption<RulePresetCatalogSource>[] = [
  { label: 'Current', value: 'current' },
  { label: 'Any', value: 'any' },
  ...RULE_NEIGHBORHOODS.map((neighborhood) => ({
    label: neighborhood.label,
    value: neighborhood.id,
  })),
];

export function RulePresetList() {
  const currentRule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const rulePresetSource = useInstrumentStore(
    (state) => state.rulePresetSource,
  );
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);
  const activeNeighborhoodId = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const [selectedSource, setSelectedSource] = useState<RulePresetCatalogSource>(
    'current',
  );
  const entries = getEntriesForSource(
    selectedSource,
    activeNeighborhoodId,
  );
  const hasCustomCurrentSource = selectedSource === 'current'
    && !isStandardRuleNeighborhoodId(activeNeighborhoodId);

  return (
    <div className="rule-preset-browser">
      <div className="rule-preset-source-control">
        <span>Source</span>
        <Select
          ariaLabel="Rule preset source"
          className="rule-preset-source-select"
          options={RULE_PRESET_SOURCE_OPTIONS}
          value={selectedSource}
          onChange={setSelectedSource}
        />
      </div>

      {hasCustomCurrentSource && (
        <ControlOverrideNote>
          Custom neighborhood masks do not have their own presets. Choose
          another source to browse presets without replacing the active mask.
        </ControlOverrideNote>
      )}

      {selectedSource !== 'current' && (
        <ControlOverrideNote>
          Preset names describe their documented source neighborhood. Applying
          one changes B/S/C only; behavior may differ with the active mask.
        </ControlOverrideNote>
      )}

      <div className="rule-preset-family-groups">
        {RULE_PRESET_FAMILY_GROUPS.map((group) => {
          const familyEntries = sortRulePresetEntries(
            entries.filter((entry) => entry.stateFamily === group.id),
          );

          if (familyEntries.length === 0) {
            return null;
          }

          return (
            <section className="rule-preset-family-group" key={group.id}>
              <h3 className="rule-preset-family-title">{group.label}</h3>
              <RulePresetListView
                ariaLabel={`${group.label} rule presets`}
                items={familyEntries.map((entry) => {
                  const sourceNeighborhood = getRuleNeighborhood(
                    entry.neighborhoodId,
                  );
                  const hasMatchingSource = rulePresetSource?.id === entry.id
                    && rulePresetSource.neighborhoodId === entry.neighborhoodId;

                  return {
                    cautionMessage: hasZeroNeighborBirth(entry)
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
                })}
              />
            </section>
          );
        })}
      </div>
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

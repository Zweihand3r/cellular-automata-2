import { getRuleCatalogEntries } from '../../../../constants/rulePresets';
import { matchesRuleCatalogEntry } from '../../../../simulation/rules/ruleCatalog';
import {
  getRuleNeighborhoodId,
  getRuleNeighborhood,
  isStandardRuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';
import { hasZeroNeighborBirth } from '../../../../simulation/rules/ruleSafety';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import {
  createInstrumentRulePreset,
  RULE_PRESET_FAMILY_GROUPS,
} from './ruleControlOptions';
import { ZERO_NEIGHBOR_BIRTH_CAUTION } from './ruleCautions';
import { RulePresetListView } from './RulePresetListView';
import './RulePresetList.css';

export function RulePresetList() {
  const currentRule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);
  const neighborhoodId = getRuleNeighborhoodId(ruleNeighborhoodMask);

  if (!isStandardRuleNeighborhoodId(neighborhoodId)) {
    return (
      <p className="rule-preset-empty-message">
        Presets use fixed neighborhood geometry. Switch to a standard
        neighborhood to browse them.
      </p>
    );
  }

  const neighborhood = getRuleNeighborhood(neighborhoodId);
  const entries = getRuleCatalogEntries(neighborhoodId);

  return (
    <div className="rule-preset-family-groups">
      {RULE_PRESET_FAMILY_GROUPS.map((group) => {
        const familyEntries = entries.filter(
          (entry) => entry.stateFamily === group.id,
        );

        if (familyEntries.length === 0) {
          return null;
        }

        return (
          <section className="rule-preset-family-group" key={group.id}>
            <h3 className="rule-preset-family-title">{group.label}</h3>
            <RulePresetListView
              ariaLabel={`${group.label} rule presets`}
              items={familyEntries.map((entry) => ({
                cautionMessage: hasZeroNeighborBirth(entry)
                  ? ZERO_NEIGHBOR_BIRTH_CAUTION.message
                  : undefined,
                id: entry.id,
                isActive: matchesRuleCatalogEntry(
                  entry,
                  '2d',
                  neighborhoodId,
                  currentRule,
                ),
                name: entry.name,
                notation: formatRuleNotation(entry, {
                  maxNeighborCount: neighborhood.maxNeighborCount,
                }),
                onSelect: () => selectRulePreset(
                  createInstrumentRulePreset(entry),
                ),
                subtitle: entry.subtitle,
              }))}
            />
          </section>
        );
      })}
    </div>
  );
}

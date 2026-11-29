import { ToolbarSelect } from '../../ui/select/ToolbarSelect';
import {
  RULE_NEIGHBORHOOD_SHORT_LABELS,
  RULE_PRESET_SOURCE_OPTIONS,
  type RulePresetCatalogSource,
} from './ruleControlOptions';

/**
 * Compact source picker for the Rule configuration Presets header. The trigger
 * uses short neighborhood names (M8, VN12) to fit; the menu keeps full names.
 */
export function RulePresetSourceSelect({
  source,
  onChange,
}: {
  source: RulePresetCatalogSource;
  onChange: (source: RulePresetCatalogSource) => void;
}) {
  const label = RULE_PRESET_SOURCE_OPTIONS.find(
    (option) => option.value === source,
  )?.label ?? 'Current';
  const shortLabel = source === 'current' || source === 'any'
    ? label
    : RULE_NEIGHBORHOOD_SHORT_LABELS[source];

  return (
    <ToolbarSelect<RulePresetCatalogSource>
      ariaLabel="Preset source"
      maxWidth={104}
      options={RULE_PRESET_SOURCE_OPTIONS}
      title={`Preset source: ${label}`}
      triggerLabel={shortLabel}
      value={source}
      onChange={onChange}
    />
  );
}

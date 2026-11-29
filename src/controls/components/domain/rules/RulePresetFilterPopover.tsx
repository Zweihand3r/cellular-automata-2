import { ListFilter } from 'lucide-react';
import type { RuleCatalogEntry } from '../../../../simulation/rules/ruleCatalog';
import { Button } from '../../ui/Button';
import { ButtonGroup, ButtonGroupToggle } from '../../ui/ButtonGroup';
import { PopoverControlCluster, PopoverSection } from '../../ui/PopoverSection';
import { PopoverTrigger } from '../../ui/PopoverTrigger';
import { Switch } from '../../ui/Switch';
import { Toggle } from '../../ui/Toggle';
import {
  countActiveRulePresetFilters,
  DEFAULT_RULE_PRESET_FILTERS,
  formatRuleTrait,
  RULE_PRESET_ORIGIN_OPTIONS,
  type RulePresetFilters,
} from './rulePresetFilters';
import './RulePresetFilterPopover.css';

/** Filters for the Rule configuration preset list. Counts describe the current source. */
export function RulePresetFilterPopover({
  entries,
  filters,
  onChange,
}: {
  entries: readonly RuleCatalogEntry[];
  filters: RulePresetFilters;
  onChange: (filters: RulePresetFilters) => void;
}) {
  const activeFilterCount = countActiveRulePresetFilters(filters);
  const triggerLabel = activeFilterCount === 0
    ? 'Filter rule presets'
    : `Filter rule presets, ${activeFilterCount} active`;
  const originCounts = countValues(entries.map((entry) => entry.provenance.tier));
  const traitCounts = countValues(entries.flatMap((entry) => entry.traits ?? []));
  const traits = [...traitCounts.keys()].sort((left, right) => left.localeCompare(right));
  // Keep selected traits visible even when the current source lacks them.
  const shownTraits = [...new Set([...traits, ...filters.traits])];
  const toggleListValue = <TValue,>(values: readonly TValue[], value: TValue) => (
    values.includes(value)
      ? values.filter((candidate) => candidate !== value)
      : [...values, value]
  );

  return (
    <PopoverTrigger
      popoverLabel="Rule preset filters"
      popoverClassName="rule-preset-filter-popover"
      renderTrigger={({
        ariaControls,
        ariaExpanded,
        ariaHasPopup,
        disabled,
        onClick,
        onContextMenu,
        triggerRef,
      }) => (
        <Button
          ref={triggerRef}
          aria-controls={ariaControls}
          aria-expanded={ariaExpanded}
          aria-haspopup={ariaHasPopup}
          aria-label={triggerLabel}
          aria-pressed={activeFilterCount > 0}
          className={[
            'rule-preset-filter-trigger',
            activeFilterCount > 0 ? 'is-active' : '',
          ].filter(Boolean).join(' ')}
          disabled={disabled}
          icon={(
            <>
              <ListFilter aria-hidden="true" />
              {activeFilterCount > 0 && (
                <span aria-hidden="true" className="rule-preset-filter-count">
                  {activeFilterCount}
                </span>
              )}
            </>
          )}
          title={triggerLabel}
          onClick={onClick}
          onContextMenu={onContextMenu}
        />
      )}
    >
      <PopoverSection label="States">
        <ButtonGroup ariaLabel="Rule state family filter" fullWidth>
          <ButtonGroupToggle
            pressed={filters.family === 'all'}
            onToggle={() => onChange({ ...filters, family: 'all' })}
          >
            All
          </ButtonGroupToggle>
          <ButtonGroupToggle
            pressed={filters.family === 'binary'}
            onToggle={() => onChange({ ...filters, family: 'binary' })}
          >
            Binary
          </ButtonGroupToggle>
          <ButtonGroupToggle
            pressed={filters.family === 'generations'}
            onToggle={() => onChange({ ...filters, family: 'generations' })}
          >
            Generations
          </ButtonGroupToggle>
        </ButtonGroup>
      </PopoverSection>

      <PopoverSection label="Origin">
        <PopoverControlCluster ariaLabel="Rule origin filters">
          {RULE_PRESET_ORIGIN_OPTIONS.map((origin) => (
            <CountedFilterToggle
              key={origin.id}
              count={originCounts.get(origin.id) ?? 0}
              label={origin.label}
              pressed={filters.origins.includes(origin.id)}
              onToggle={() => onChange({
                ...filters,
                origins: toggleListValue(filters.origins, origin.id),
              })}
            />
          ))}
        </PopoverControlCluster>
      </PopoverSection>

      {shownTraits.length > 0 && (
        <PopoverSection label="Behaviour">
          <PopoverControlCluster ariaLabel="Rule behaviour filters">
            {shownTraits.map((trait) => (
              <CountedFilterToggle
                key={trait}
                count={traitCounts.get(trait) ?? 0}
                label={formatRuleTrait(trait)}
                pressed={filters.traits.includes(trait)}
                onToggle={() => onChange({
                  ...filters,
                  traits: toggleListValue(filters.traits, trait),
                })}
              />
            ))}
          </PopoverControlCluster>
        </PopoverSection>
      )}

      <Switch
        checked={filters.hideFlashing}
        label="Hide flashing (B0) rules"
        onChange={(hideFlashing) => onChange({ ...filters, hideFlashing })}
      />

      {activeFilterCount > 0 && (
        <Button fullWidth onClick={() => onChange(DEFAULT_RULE_PRESET_FILTERS)}>
          Clear filters
        </Button>
      )}
    </PopoverTrigger>
  );
}

function CountedFilterToggle({
  count,
  label,
  onToggle,
  pressed,
}: {
  count: number;
  label: string;
  onToggle: () => void;
  pressed: boolean;
}) {
  return (
    <Toggle
      aria-label={`${label}, ${count} presets`}
      className="rule-preset-filter-option"
      pressed={pressed}
      onToggle={onToggle}
    >
      {label}
      <span aria-hidden="true" className="rule-preset-filter-option-count">
        {count}
      </span>
    </Toggle>
  );
}

function countValues<TValue>(values: readonly TValue[]) {
  const counts = new Map<TValue, number>();

  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return counts;
}

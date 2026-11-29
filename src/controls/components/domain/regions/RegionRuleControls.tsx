import { Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Moore8Rule } from '../../../../simulation/rules/moore8Rule';
import type {
  RuleCatalogEntry,
  RulePresetSource,
} from '../../../../simulation/rules/ruleCatalog';
import type {
  RuleNeighborhoodId,
  StandardRuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import { ControlSummary } from '../../layout/ControlSummary';
import { PopoverButton } from '../../ui/PopoverButton';
import { PopoverSection } from '../../ui/PopoverSection';
import { Select } from '../../ui/select/Select';
import {
  CUSTOM_RULE_PRESET_VALUE,
  findDisplayedRulePreset,
  getRulePreset,
  getRulePresetOptions,
} from '../rules/ruleControlOptions';
import { RuleToolbarTransitionControls } from '../rules/RuleToolbarTransitionControls';
import { ControlLockLabelView } from '../randomizer/ControlLockLabel';
import './RegionRuleControls.css';

type RegionRuleControlsProps = {
  // Names the controls for assistive technology; defaults to the title.
  accessibleName?: string;
  // Shown in place of the title, e.g. with a region chip.
  label?: ReactNode;
  maxNeighborCount: number;
  lockControl: ReactNode;
  neighborhoodId: RuleNeighborhoodId;
  rule: Moore8Rule;
  rulePresetSource: RulePresetSource<StandardRuleNeighborhoodId> | null;
  title: string;
  onBirthChange: (counts: number[]) => void;
  onPresetSelect: (
    preset: RuleCatalogEntry<'2d', StandardRuleNeighborhoodId>,
  ) => void;
  onStateCountChange: (stateCount: number) => void;
  onSurvivalChange: (counts: number[]) => void;
};

export function RegionRuleControls({
  accessibleName,
  label,
  maxNeighborCount,
  lockControl,
  neighborhoodId,
  rule,
  rulePresetSource,
  title,
  onBirthChange,
  onPresetSelect,
  onStateCountChange,
  onSurvivalChange,
}: RegionRuleControlsProps) {
  const name = accessibleName ?? title;
  const presetOptions = getRulePresetOptions(neighborhoodId);
  const matchingPreset = findDisplayedRulePreset(
    rule,
    neighborhoodId,
    rulePresetSource,
  );

  return (
    <ControlSummary
      className="regions-rule-row"
      title={(
        <ControlLockLabelView
          label={label ?? title}
          lockControl={lockControl}
        />
      )}
    >
      <div className="regions-rule-actions">
        <Select
          ariaLabel={`${name} preset`}
          searchLabel="Search rule presets"
          searchPlaceholder="Name, B/S/C, or trait"
          className="regions-rule-preset-select"
          disabled={presetOptions.length === 0}
          options={presetOptions}
          triggerLabel={presetOptions.length === 0
            ? 'No presets'
            : matchingPreset?.name ?? 'Custom'}
          value={matchingPreset?.id ?? CUSTOM_RULE_PRESET_VALUE}
          onChange={(presetId) => {
            const preset = getRulePreset(neighborhoodId, presetId);

            if (preset) {
              onPresetSelect(preset);
            }
          }}
        />
        <PopoverButton
          icon={(
            <Settings2 aria-hidden="true" size={16} strokeWidth={2.25} />
          )}
          label={`Customize ${name}`}
          popoverClassName="regions-rule-popover"
          popoverLabel={`Customize ${name}`}
        >
          <PopoverSection label={name}>
            <RuleToolbarTransitionControls
              ariaLabel={`${name} transition`}
              birth={rule.birth}
              maxNeighborCount={maxNeighborCount}
              stateCount={rule.stateCount}
              survival={rule.survival}
              onBirthChange={onBirthChange}
              onStateCountChange={onStateCountChange}
              onSurvivalChange={onSurvivalChange}
            />
          </PopoverSection>
        </PopoverButton>
      </div>
    </ControlSummary>
  );
}

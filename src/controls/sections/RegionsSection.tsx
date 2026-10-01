import { Settings2 } from 'lucide-react';
import {
  REGION_A_VISUALIZATION_COLOR,
  REGION_B_VISUALIZATION_COLOR,
} from '../../constants/regions';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useUiStore } from '../../state/useUiStore';
import {
  getActiveRuleNeighborCount,
  getRuleNeighborhood,
  getRuleNeighborhoodId,
  type RuleNeighborCount,
} from '../../simulation/rules/ruleNeighborhood';
import {
  createRuleSplitTransition,
  RULE_SPLIT_LINE_ANGLE_MAX,
  RULE_SPLIT_LINE_ANGLE_MIN,
} from '../../simulation/rules/ruleSplit';
import { RuleToolbarTransitionControls } from '../components/domain/rules/RuleToolbarTransitionControls';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlOverrideNote } from '../components/layout/ControlOverrideNote';
import { ControlRow } from '../components/layout/ControlRow';
import { ControlSummary } from '../components/layout/ControlSummary';
import { PopoverButton } from '../components/ui/PopoverButton';
import { PopoverSection } from '../components/ui/PopoverSection';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';
import {
  CUSTOM_RULE_PRESET_VALUE,
  createInstrumentRulePresetSource,
  findDisplayedRulePreset,
  getRulePreset,
  getRulePresetOptions,
} from '../components/domain/rules/ruleControlOptions';
import './RegionsSection.css';

const LINE_PRESET_OPTIONS = [
  { label: 'Vertical', value: 90 },
  { label: 'Horizontal', value: 0 },
  { label: 'Diagonal /', value: 135 },
  { label: 'Diagonal \\', value: 45 },
] as const;

const BOUNDARY_OPTIONS = [
  { label: 'Shared neighbors', value: 'mutual' },
  { label: 'Isolated regions', value: 'isolated' },
] as const;

export type RegionsSectionProps = {
  onRuleConfigOpen: () => void;
};

export function RegionsSection({ onRuleConfigOpen }: RegionsSectionProps) {
  const ruleSplit = useInstrumentStore((state) => state.ruleSplit);
  const isRegionVisualizationEnabled = useUiStore(
    (state) => state.isRegionVisualizationEnabled,
  );
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const setRuleSplitBirthCounts = useInstrumentStore(
    (state) => state.setRuleSplitBirthCounts,
  );
  const setRuleSplitBoundary = useInstrumentStore(
    (state) => state.setRuleSplitBoundary,
  );
  const setRuleSplitEnabled = useInstrumentStore(
    (state) => state.setRuleSplitEnabled,
  );
  const setRuleSplitLineAngle = useInstrumentStore(
    (state) => state.setRuleSplitLineAngle,
  );
  const setRuleSplitLinePosition = useInstrumentStore(
    (state) => state.setRuleSplitLinePosition,
  );
  const setRuleSplitStateCount = useInstrumentStore(
    (state) => state.setRuleSplitStateCount,
  );
  const setRuleSplitSurvivalCounts = useInstrumentStore(
    (state) => state.setRuleSplitSurvivalCounts,
  );
  const selectRuleSplitPreset = useInstrumentStore(
    (state) => state.selectRuleSplitPreset,
  );
  const setRegionVisualizationEnabled = useUiStore(
    (state) => state.setRegionVisualizationEnabled,
  );
  const neighborhoodId = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const neighborhood = getRuleNeighborhood(neighborhoodId);
  const neighborhoodTriggerLabel = neighborhoodId === 'custom'
    ? 'Custom Neighborhood'
    : neighborhood.label;
  const maxNeighborCount = getActiveRuleNeighborCount(ruleNeighborhoodMask);
  const presetOptions = getRulePresetOptions(neighborhoodId);
  const matchingPreset = findDisplayedRulePreset(
    ruleSplit.secondaryRule,
    neighborhoodId,
    ruleSplit.secondaryRulePresetSource,
  );
  const linePreset = LINE_PRESET_OPTIONS.find(
    (option) => option.value === ruleSplit.selector.angleDegrees,
  );
  const linePositionPercent = Math.round(ruleSplit.selector.position * 100);

  return (
    <CollapsibleSection
      sectionId="regions"
      title="Regions"
    >
      <Switch
        checked={ruleSplit.enabled}
        label="Enable regions"
        onChange={setRuleSplitEnabled}
      />

      <Switch
        checked={isRegionVisualizationEnabled}
        disabled={!ruleSplit.enabled}
        label="Visualize regions"
        onChange={setRegionVisualizationEnabled}
      />

      {ruleSplit.enabled && isRegionVisualizationEnabled && (
        <div
          aria-label="Region visualization legend"
          className="regions-legend"
        >
          <span className="regions-legend-item">
            <span
              aria-hidden="true"
              className="regions-legend-swatch"
              style={{ backgroundColor: REGION_A_VISUALIZATION_COLOR }}
            />
            Region A
          </span>
          <span className="regions-legend-item">
            <span
              aria-hidden="true"
              className="regions-legend-swatch"
              style={{ backgroundColor: REGION_B_VISUALIZATION_COLOR }}
            />
            Region B
          </span>
        </div>
      )}

      <ControlFieldRow label="Line">
        <Select
          ariaLabel="Region line preset"
          options={LINE_PRESET_OPTIONS}
          triggerLabel={linePreset?.label ?? `${String(
            ruleSplit.selector.angleDegrees
          )} deg`}
          value={ruleSplit.selector.angleDegrees}
          onChange={setRuleSplitLineAngle}
        />
      </ControlFieldRow>

      <ControlRow>
        <span>Angle</span>
        <Slider
          aria-label="Region line angle"
          max={RULE_SPLIT_LINE_ANGLE_MAX}
          min={RULE_SPLIT_LINE_ANGLE_MIN}
          step={1}
          value={ruleSplit.selector.angleDegrees}
          valueInput={{
            ariaLabel: 'Region line angle value',
            onChange: setRuleSplitLineAngle,
            suffix: ' deg',
          }}
        />
      </ControlRow>

      <ControlRow>
        <span>Position</span>
        <Slider
          aria-label="Region line position"
          max={100}
          min={-100}
          step={1}
          value={linePositionPercent}
          valueInput={{
            ariaLabel: 'Region line position value',
            onChange: (value) => setRuleSplitLinePosition(value / 100),
            suffix: '%',
          }}
        />
      </ControlRow>

      <ControlFieldRow label="Boundary">
        <Select
          ariaLabel="Region boundary behavior"
          options={BOUNDARY_OPTIONS}
          value={ruleSplit.boundary}
          onChange={setRuleSplitBoundary}
        />
      </ControlFieldRow>

      <ControlSummary
        detail={(
          <button
            aria-label={`Open rule configuration for ${neighborhoodTriggerLabel}`}
            className="regions-neighborhood-summary-link"
            onClick={onRuleConfigOpen}
            type="button"
          >
            {neighborhoodTriggerLabel}
          </button>
        )}
        title="Region B rule"
      >
        <div className="regions-rule-actions">
          <Select
            ariaLabel="Region B rule preset"
            disabled={presetOptions.length === 0}
            options={presetOptions}
            triggerLabel={presetOptions.length === 0
              ? 'No presets'
              : matchingPreset?.name ?? 'Custom'}
            value={matchingPreset?.id ?? CUSTOM_RULE_PRESET_VALUE}
            onChange={(presetId) => {
              const preset = getRulePreset(neighborhoodId, presetId);

              if (preset) {
                selectRuleSplitPreset(
                  createRuleSplitTransition(preset),
                  createInstrumentRulePresetSource(preset),
                );
              }
            }}
          />
          <PopoverButton
            icon={(
              <Settings2 aria-hidden="true" size={16} strokeWidth={2.25} />
            )}
            label="Customize Region B rule"
            popoverClassName="regions-rule-popover"
            popoverLabel="Customize Region B rule"
          >
            <PopoverSection label="Region B rule">
              <RuleToolbarTransitionControls
                ariaLabel="Region B rule transition"
                birth={ruleSplit.secondaryRule.birth}
                maxNeighborCount={maxNeighborCount}
                stateCount={ruleSplit.secondaryRule.stateCount}
                survival={ruleSplit.secondaryRule.survival}
                onBirthChange={(counts) => {
                  setRuleSplitBirthCounts(counts as RuleNeighborCount[]);
                }}
                onStateCountChange={setRuleSplitStateCount}
                onSurvivalChange={(counts) => {
                  setRuleSplitSurvivalCounts(counts as RuleNeighborCount[]);
                }}
              />
            </PopoverSection>
          </PopoverButton>
        </div>
      </ControlSummary>

      <ControlOverrideNote>
        The main Rule controls edit Region A. Neighborhood mode and mask apply
        to both regions.
      </ControlOverrideNote>
    </CollapsibleSection>
  );
}

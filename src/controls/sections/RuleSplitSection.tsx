import { useInstrumentStore } from '../../state/useInstrumentStore';
import { getRuleNeighborhoodId } from '../../simulation/rules/ruleNeighborhood';
import {
  createRuleSplitTransition,
  RULE_SPLIT_LINE_ANGLE_MAX,
  RULE_SPLIT_LINE_ANGLE_MIN,
} from '../../simulation/rules/ruleSplit';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlOverrideNote } from '../components/layout/ControlOverrideNote';
import { ControlRow } from '../components/layout/ControlRow';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';
import {
  createInstrumentRulePresetSource,
  getRulePreset,
  getRulePresetOptions,
} from '../components/domain/rules/ruleControlOptions';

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

export function RuleSplitSection() {
  const ruleSplit = useInstrumentStore((state) => state.ruleSplit);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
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
  const selectRuleSplitPreset = useInstrumentStore(
    (state) => state.selectRuleSplitPreset,
  );
  const neighborhoodId = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const presetOptions = getRulePresetOptions(neighborhoodId);
  const presetSourceMatchesNeighborhood =
    ruleSplit.secondaryRulePresetSource.neighborhoodId === neighborhoodId;
  const linePreset = LINE_PRESET_OPTIONS.find(
    (option) => option.value === ruleSplit.selector.angleDegrees,
  );
  const linePositionPercent = Math.round(ruleSplit.selector.position * 100);

  return (
    <CollapsibleSection
      sectionId="rule-split"
      title="Rule Split"
    >
      <Switch
        checked={ruleSplit.enabled}
        label="Enable rule split"
        onChange={setRuleSplitEnabled}
      />

      <ControlFieldRow label="Line">
        <Select
          ariaLabel="Rule split line preset"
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
          aria-label="Rule split line angle"
          max={RULE_SPLIT_LINE_ANGLE_MAX}
          min={RULE_SPLIT_LINE_ANGLE_MIN}
          step={1}
          value={ruleSplit.selector.angleDegrees}
          valueInput={{
            ariaLabel: 'Rule split line angle value',
            onChange: setRuleSplitLineAngle,
            suffix: ' deg',
          }}
        />
      </ControlRow>

      <ControlRow>
        <span>Position</span>
        <Slider
          aria-label="Rule split line position"
          max={100}
          min={-100}
          step={1}
          value={linePositionPercent}
          valueInput={{
            ariaLabel: 'Rule split line position value',
            onChange: (value) => setRuleSplitLinePosition(value / 100),
            suffix: '%',
          }}
        />
      </ControlRow>

      <ControlFieldRow label="Boundary">
        <Select
          ariaLabel="Rule split boundary"
          options={BOUNDARY_OPTIONS}
          value={ruleSplit.boundary}
          onChange={setRuleSplitBoundary}
        />
      </ControlFieldRow>

      <ControlFieldRow label="Region B preset">
        <Select
          ariaLabel="Region B rule preset"
          disabled={presetOptions.length === 0}
          options={presetOptions}
          triggerLabel={ruleSplit.secondaryRulePresetSource.name}
          value={ruleSplit.secondaryRulePresetSource.id}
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
      </ControlFieldRow>

      <ControlOverrideNote>
        Region A uses the main rule. Region B is on the positive side of the
        line. Each region uses its preset's B/S/C rule; both share the current
        neighborhood. Refractory states above the destination region's C limit
        are clamped before evaluation; C2 treats them as empty.
      </ControlOverrideNote>

      {!presetSourceMatchesNeighborhood && (
        <ControlOverrideNote>
          The saved Region B preset came from another neighborhood. Choose a
          current-neighborhood preset to replace it.
        </ControlOverrideNote>
      )}

      {neighborhoodId === 'custom' && (
        <ControlOverrideNote>
          Custom neighborhood masks have no preset list. The selected Region B
          birth and survival counts remain active with the custom mask.
        </ControlOverrideNote>
      )}

      {neighborhoodId !== 'custom' && presetOptions.length === 0 && (
        <ControlOverrideNote>
          No Region B presets are available for the current neighborhood and
          split configuration.
        </ControlOverrideNote>
      )}
    </CollapsibleSection>
  );
}

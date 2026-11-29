import { Eye, EyeOff, SquareSplitVertical } from 'lucide-react';
import {
  REGION_A_VISUALIZATION_COLOR,
  REGION_B_VISUALIZATION_COLOR,
} from '../../constants/regions';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useUiStore } from '../../state/useUiStore';
import {
  getActiveRuleNeighborCount,
  getRuleNeighborhoodId,
  type RuleNeighborCount,
} from '../../simulation/rules/ruleNeighborhood';
import {
  createRuleSplitTransition,
  type RuleSplitLayout,
} from '../../simulation/rules/ruleSplit';
import { RegionLayoutControls } from '../components/domain/regions/RegionLayoutControls';
import {
  createRegionSelectorForLayout,
  REGION_LAYOUT_OPTIONS,
} from '../components/domain/regions/regionLayoutOptions';
import {
  RegionACompositionControls,
  RegionBCompositionControls,
} from '../components/domain/regions/RegionCompositionControls';
import { RegionLabel } from '../components/domain/regions/RegionLabel';
import { RegionRuleControls } from '../components/domain/regions/RegionRuleControls';
import { LockToggle } from '../components/domain/randomizer/LockToggle';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import {
  ControlOverrideNote,
  ControlOverrideNoteButton,
} from '../components/layout/ControlOverrideNote';
import { Switch } from '../components/ui/Switch';
import { RegionPairingRandomizerControls } from './RegionPairingRandomizerControls';
import './RegionsSection.css';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import {
  createInstrumentRulePreset,
  createInstrumentRulePresetSource,
} from '../components/domain/rules/ruleControlOptions';

export type RegionsSectionProps = {
  onRuleConfigOpen: () => void;
};

export function RegionsSection({ onRuleConfigOpen }: RegionsSectionProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const rulePresetSource = useInstrumentStore(
    (state) => state.rulePresetSource,
  );
  const ruleSplit = useInstrumentStore((state) => state.ruleSplit);
  const ruleSplitTemporarilyEnabled = useInstrumentStore(
    (state) => state.ruleSplitTemporarilyEnabled,
  );
  // Temporary regions run for a full Regions-focus roll but leave the switch
  // off.
  const regionsSwitchedOn = ruleSplit.enabled && !ruleSplitTemporarilyEnabled;
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const regionBComposition = useInstrumentStore(
    (state) => state.regionBComposition,
  );
  const applyVisualComposition = useInstrumentStore(
    (state) => state.applyVisualComposition,
  );
  const setRegionBComposition = useInstrumentStore(
    (state) => state.setRegionBComposition,
  );
  const isRegionVisualizationEnabled = useUiStore(
    (state) => state.isRegionVisualizationEnabled,
  );
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const setBirthCounts = useInstrumentStore((state) => state.setBirthCounts);
  const setRuleStateCount = useInstrumentStore(
    (state) => state.setRuleStateCount,
  );
  const setSurvivalCounts = useInstrumentStore(
    (state) => state.setSurvivalCounts,
  );
  const selectRulePreset = useInstrumentStore(
    (state) => state.selectRulePreset,
  );
  const setRuleSplitBirthCounts = useInstrumentStore(
    (state) => state.setRuleSplitBirthCounts,
  );
  const setRuleSplitEnabled = useInstrumentStore(
    (state) => state.setRuleSplitEnabled,
  );
  const setRuleSplitSelector = useInstrumentStore(
    (state) => state.setRuleSplitSelector,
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
  const maxNeighborCount = getActiveRuleNeighborCount(ruleNeighborhoodMask);
  return (
    <CollapsibleSection
      controls={[
        {
          id: 'region-layout',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect<RuleSplitLayout>
              ariaLabel="Region layout"
              maxWidth={88}
              options={REGION_LAYOUT_OPTIONS}
              value={ruleSplit.selector.layout}
              onChange={(layout) => {
                setRuleSplitSelector(createRegionSelectorForLayout(
                  ruleSplit.selector,
                  layout,
                ));
              }}
            />
          ),
        },
        {
          id: 'region-visualization',
          icon: EyeOff,
          label: 'Visualize regions',
          pressed: isRegionVisualizationEnabled,
          pressedIcon: Eye,
          pressedLabel: 'Hide region visualization',
          onToggle: () =>
            setRegionVisualizationEnabled(!isRegionVisualizationEnabled),
        },
        {
          id: 'regions-enabled',
          icon: SquareSplitVertical,
          label: 'Enable regions',
          pressed: regionsSwitchedOn,
          pressedLabel: 'Disable regions',
          visibility: 'collapsed',
          onToggle: () => setRuleSplitEnabled(!regionsSwitchedOn),
        },
      ]}
      sectionId="regions"
      title="Regions"
    >
      <Switch
        checked={regionsSwitchedOn}
        label="Enable regions"
        onChange={setRuleSplitEnabled}
      />
      {ruleSplitTemporarilyEnabled && (
        <ControlOverrideNote>
          Turned on by the Regions focus; randomizing with another focus turns
          them off.{' '}
          <ControlOverrideNoteButton onClick={() => setRuleSplitEnabled(true)}>
            Keep them on
          </ControlOverrideNoteButton>
        </ControlOverrideNote>
      )}
      {!ruleSplit.enabled && (
        <ControlOverrideNote>
          Regions are off. These settings apply when you turn them on.
        </ControlOverrideNote>
      )}
      {/* Dimmed while regions are off, but still editable. */}
      <div
        className={`regions-settings${ruleSplit.enabled ? '' : ' is-inactive'}`}
      >
        <RegionPairingRandomizerControls />

        <RegionLayoutControls
          dimensions={{
            columns: gridMetrics.columns,
            rows: gridMetrics.rows,
          }}
          lockControl={<LockToggle target="regionLayout" />}
          selector={ruleSplit.selector}
          onChange={setRuleSplitSelector}
        />

        <RegionRuleControls
          accessibleName="Region A rule"
          label={(
            <RegionLabel color={REGION_A_VISUALIZATION_COLOR} letter="A">
              Rule
            </RegionLabel>
          )}
          lockControl={<LockToggle label="Region A rule" target="rule" />}
          maxNeighborCount={maxNeighborCount}
          neighborhoodId={neighborhoodId}
          rule={rule}
          rulePresetSource={rulePresetSource}
          title="Rule"
          onBirthChange={(counts) => {
            setBirthCounts(counts as RuleNeighborCount[]);
          }}
          onPresetSelect={(preset) => {
            selectRulePreset(
              createInstrumentRulePreset(preset),
              createInstrumentRulePresetSource(preset),
            );
          }}
          onStateCountChange={setRuleStateCount}
          onSurvivalChange={(counts) => {
            setSurvivalCounts(counts as RuleNeighborCount[]);
          }}
        />

        <RegionRuleControls
          accessibleName="Region B rule"
          label={(
            <RegionLabel color={REGION_B_VISUALIZATION_COLOR} letter="B">
              Rule
            </RegionLabel>
          )}
          lockControl={<LockToggle target="regionBRule" />}
          maxNeighborCount={maxNeighborCount}
          neighborhoodId={neighborhoodId}
          rule={ruleSplit.secondaryRule}
          rulePresetSource={ruleSplit.secondaryRulePresetSource}
          title="Rule"
          onBirthChange={(counts) => {
            setRuleSplitBirthCounts(counts as RuleNeighborCount[]);
          }}
          onPresetSelect={(preset) => {
            selectRuleSplitPreset(
              createRuleSplitTransition(preset),
              createInstrumentRulePresetSource(preset),
            );
          }}
          onStateCountChange={setRuleSplitStateCount}
          onSurvivalChange={(counts) => {
            setRuleSplitSurvivalCounts(counts as RuleNeighborCount[]);
          }}
        />

        <RegionACompositionControls
          label={(
            <RegionLabel color={REGION_A_VISUALIZATION_COLOR} letter="A">
              Composition
            </RegionLabel>
          )}
          lockControl={(
            <LockToggle label="Region A composition" target="composition" />
          )}
          visualLayers={visualLayers}
          onSelect={applyVisualComposition}
        />

        <RegionBCompositionControls
          composition={regionBComposition}
          label={(
            <RegionLabel color={REGION_B_VISUALIZATION_COLOR} letter="B">
              Composition
            </RegionLabel>
          )}
          lockControl={<LockToggle target="regionBComposition" />}
          onChange={setRegionBComposition}
        />

        <ControlOverrideNote>
          Rule and Visual sections edit A.{' '}
          <ControlOverrideNoteButton
            aria-label="Open shared neighborhood controls"
            onClick={onRuleConfigOpen}
          >
            Neighborhood
          </ControlOverrideNoteButton>{' '}
          is shared.
        </ControlOverrideNote>
      </div>
    </CollapsibleSection>
  );
}

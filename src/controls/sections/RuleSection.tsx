import { Settings2 } from 'lucide-react';
import {
  getActiveRuleNeighborCount,
  getRuleNeighborhood,
} from '../../simulation/rules/ruleNeighborhood';
import { formatRuleNotation } from '../../simulation/rules/ruleNotation';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { NavigationButton } from '../components/ui/NavigationButton';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlSummary } from '../components/layout/ControlSummary';
import { RuleCountControls } from '../components/domain/rules/RuleCountControls';
import { RuleNeighborhoodSelect } from '../components/domain/rules/RuleNeighborhoodSelect';
import { RulePresetSelect } from '../components/domain/rules/RulePresetSelect';
import { RuleRandomizerControls } from '../components/domain/rules/RuleRandomizerControls';
import { RuleStateCountControl } from '../components/domain/rules/RuleStateCountControl';
import {
  CUSTOM_RULE_PRESET_VALUE,
  createInstrumentRulePreset,
  createInstrumentRulePresetSource,
  findDisplayedRulePreset,
  getRulePreset,
  getRulePresetOptions,
  RULE_NEIGHBORHOOD_SHORT_LABELS,
} from '../components/domain/rules/ruleControlOptions';
import {
  useRuleNeighborhoodControl,
} from '../components/domain/rules/useRuleNeighborhoodControl';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import './RuleSection.css';

export type RuleSectionProps = {
  onRuleConfigOpen: () => void;
};

export function RuleSection({
  onRuleConfigOpen,
}: RuleSectionProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const rulePresetSource = useInstrumentStore(
    (state) => state.rulePresetSource,
  );
  const selectRulePreset = useInstrumentStore(
    (state) => state.selectRulePreset,
  );
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.rule);
  const randomizeRuleSection = useRandomizerStore((state) => state.randomizeRuleSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const {
    neighborhoodOptions,
    ruleNeighborhood,
    selectNeighborhood,
  } = useRuleNeighborhoodControl();
  const matchingPreset = findDisplayedRulePreset(
    rule,
    ruleNeighborhood,
    rulePresetSource,
  );
  const ruleSummary = formatRuleNotation(rule, {
    maxNeighborCount: Math.max(
      getActiveRuleNeighborCount(ruleNeighborhoodMask),
      ...rule.birth,
      ...rule.survival,
    ),
    neighborhoodLabel: getRuleNeighborhood(ruleNeighborhood).notationLabel,
  });
  const hasPresetControl = ruleNeighborhood !== 'custom';

  return (
    <CollapsibleSection
      controls={[
        ...(hasPresetControl ? [{
          id: 'rule-preset',
          visibility: 'collapsed' as const,
          content: (
            <ToolbarSelect
              ariaLabel="Rule preset"
              searchLabel="Search rule presets"
              searchPlaceholder="Name, B/S/C, or trait"
              maxWidth={62}
              options={getRulePresetOptions(ruleNeighborhood)}
              triggerLabel={matchingPreset?.name ?? 'Custom'}
              value={matchingPreset?.id ?? CUSTOM_RULE_PRESET_VALUE}
              onChange={(presetId) => {
                const preset = getRulePreset(
                  ruleNeighborhood,
                  presetId,
                );

                if (preset) {
                  selectRulePreset(
                    createInstrumentRulePreset(preset),
                    createInstrumentRulePresetSource(preset),
                  );
                }
              }}
            />
          ),
        }] : []),
        {
          id: 'rule-neighborhood',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Rule neighborhood"
              maxWidth="none"
              options={neighborhoodOptions}
              triggerLabel={RULE_NEIGHBORHOOD_SHORT_LABELS[ruleNeighborhood]}
              value={ruleNeighborhood}
              onChange={selectNeighborhood}
            />
          ),
        },
      ]}
      sectionId="rule"
      randomize={{
        label: 'Randomize rule',
        onClick: randomizeRuleSection,
      }}
      lock={{
        isLocked: isRandomizerLocked,
        label: 'Rule randomizer',
        onToggle: () => toggleRandomizerLock('rule'),
      }}
      titleContextAction={{
        label: 'Open rule configuration',
        onClick: onRuleConfigOpen,
      }}
      title="Rule"
    >
      <RuleNeighborhoodSelect />

      <ControlSummary
        className="rule-summary"
        detail={ruleSummary}
        title={<RulePresetSelect />}
      >
        <NavigationButton
          icon={<Settings2 size={16} strokeWidth={2.25} />}
          onClick={onRuleConfigOpen}
        >
          Configure
        </NavigationButton>
      </ControlSummary>

      <RuleRandomizerControls />
      <RuleCountControls />
      <RuleStateCountControl />
    </CollapsibleSection>
  );
}

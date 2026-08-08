import { Settings2 } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { Button } from '../components/ui/Button';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlSummary } from '../components/layout/ControlSummary';
import { RuleCountControls } from '../components/domain/rules/RuleCountControls';
import { RuleNeighborhoodSelect } from '../components/domain/rules/RuleNeighborhoodSelect';
import { RulePresetSelect } from '../components/domain/rules/RulePresetSelect';
import { RuleRandomizerControls } from '../components/domain/rules/RuleRandomizerControls';
import { RuleStateCountControl } from '../components/domain/rules/RuleStateCountControl';
import {
  CUSTOM_RULE_PRESET_VALUE,
  findMatchingRulePreset,
  getRulePreset,
  RULE_NEIGHBORHOOD_OPTIONS,
  RULE_NEIGHBORHOOD_SHORT_LABELS,
  RULE_PRESET_OPTIONS,
} from '../components/domain/rules/ruleControlOptions';
import {
  useRuleNeighborhoodControl,
} from '../components/domain/rules/useRuleNeighborhoodControl';
import { ToolbarSelect } from '../components/ui/ToolbarSelect';
import './RuleSection.css';

export type RuleSectionProps = {
  ruleName: string;
  ruleSummary: string;
  onRuleConfigOpen: () => void;
};

export function RuleSection({
  ruleName,
  ruleSummary,
  onRuleConfigOpen,
}: RuleSectionProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const selectRulePreset = useInstrumentStore(
    (state) => state.selectRulePreset,
  );
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.rule);
  const randomizeRuleSection = useRandomizerStore((state) => state.randomizeRuleSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const {
    isPinnedByInstrumentArchetype,
    ruleNeighborhood,
    selectNeighborhood,
  } = useRuleNeighborhoodControl();
  const matchingPreset = findMatchingRulePreset(rule);

  return (
    <CollapsibleSection
      controls={[
        {
          hidden: ruleNeighborhood !== 'moore8',
          id: 'rule-preset',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Rule preset"
              maxWidth={62}
              options={RULE_PRESET_OPTIONS}
              triggerLabel={matchingPreset?.name ?? 'Custom'}
              value={matchingPreset?.id ?? CUSTOM_RULE_PRESET_VALUE}
              onChange={(presetId) => {
                const preset = getRulePreset(presetId);

                if (preset) {
                  selectRulePreset(preset);
                }
              }}
            />
          ),
        },
        {
          id: 'rule-neighborhood',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Rule neighborhood"
              disabled={isPinnedByInstrumentArchetype}
              maxWidth={48}
              options={RULE_NEIGHBORHOOD_OPTIONS}
              title={isPinnedByInstrumentArchetype
                ? 'Neighborhood pinned by instrument archetype'
                : undefined}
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
        title={ruleNeighborhood === 'moore8'
          ? <RulePresetSelect ruleName={ruleName} />
          : ruleName}
      >
        <Button
          icon={<Settings2 size={16} strokeWidth={2.25} />}
          onClick={onRuleConfigOpen}
        >
          Configure
        </Button>
      </ControlSummary>

      <RuleRandomizerControls />
      <RuleCountControls />
      <RuleStateCountControl />
    </CollapsibleSection>
  );
}

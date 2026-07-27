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
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.rule);
  const randomizeRuleSection = useRandomizerStore((state) => state.randomizeRuleSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <CollapsibleSection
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
    </CollapsibleSection>
  );
}

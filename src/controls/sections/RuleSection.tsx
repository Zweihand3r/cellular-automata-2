import { Settings2 } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { RuleCountControls } from '../components/RuleCountControls';
import { RuleNeighborhoodSelect } from '../components/RuleNeighborhoodSelect';
import { RulePresetSelect } from '../components/RulePresetSelect';
import { RuleRandomizerControls } from '../components/RuleRandomizerControls';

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

      <div className="rule-summary control-summary-row">
        <div className="control-summary-copy">
          <span>
            {ruleNeighborhood === 'moore8'
              ? <RulePresetSelect ruleName={ruleName} />
              : ruleName}
          </span>
          <span className="control-summary-detail">{ruleSummary}</span>
        </div>
        <Button
          icon={<Settings2 size={16} strokeWidth={2.25} />}
          onClick={onRuleConfigOpen}
        >
          Configure
        </Button>
      </div>

      <RuleRandomizerControls />
      <RuleCountControls />
    </CollapsibleSection>
  );
}

import { Binary, Settings2 } from 'lucide-react';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { RuleCountControls } from '../components/RuleCountControls';
import { RuleNeighborhoodSelect } from '../components/RuleNeighborhoodSelect';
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
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.rule);
  const randomizeRuleSection = useRandomizerStore((state) => state.randomizeRuleSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <CollapsibleSection
      icon={Binary}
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
          <span>{ruleName}</span>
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

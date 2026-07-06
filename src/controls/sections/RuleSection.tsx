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
      buttons={[
        {
          icon: Settings2,
          label: 'Open rule configuration',
          onClick: onRuleConfigOpen,
        },
      ]}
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
      title="Rule"
    >
      <RuleNeighborhoodSelect />

      <div className="rule-summary">
        <div>
          <span>{ruleName}</span>
          <span>{ruleSummary}</span>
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

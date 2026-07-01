import { Binary, Settings2 } from 'lucide-react';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { RuleCountControls } from '../components/RuleCountControls';

export type RuleSectionProps = {
  ruleName: string;
  ruleSummary: string;
  onRulePresetsOpen: () => void;
};

export function RuleSection({
  ruleName,
  ruleSummary,
  onRulePresetsOpen,
}: RuleSectionProps) {
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.rule);
  const randomizeRuleSection = useRandomizerStore((state) => state.randomizeRuleSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Settings2,
          label: 'Open rule presets',
          onClick: onRulePresetsOpen,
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
      <div className="rule-summary">
        <div>
          <span>{ruleName}</span>
          <span>{ruleSummary}</span>
        </div>
        <button type="button" className="secondary-action" onClick={onRulePresetsOpen}>
          Presets
        </button>
      </div>

      <RuleCountControls />
    </CollapsibleSection>
  );
}

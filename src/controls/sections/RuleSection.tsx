import { Binary, ExternalLink } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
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
  const isRandomizerLocked = useInstrumentStore((state) => state.randomizerLocks.rule);
  const randomizeRuleSection = useInstrumentStore((state) => state.randomizeRuleSection);
  const toggleRandomizerLock = useInstrumentStore((state) => state.toggleRandomizerLock);

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: ExternalLink,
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

import { Binary } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { RuleCountControls } from '../components/RuleCountControls';
import { SectionHeading } from '../components/SectionHeading';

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
    <div className="control-group">
      <SectionHeading
        icon={Binary}
        randomize={{
          label: 'Randomize rule',
          onClick: randomizeRuleSection,
        }}
        lock={{
          isLocked: isRandomizerLocked,
          label: 'Rule randomizer',
          onToggle: () => toggleRandomizerLock('rule'),
        }}
      >
        Rule
      </SectionHeading>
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
    </div>
  );
}

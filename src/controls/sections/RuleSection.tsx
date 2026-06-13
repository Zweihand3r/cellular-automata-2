import { Binary } from 'lucide-react';
import { RuleCountControls } from '../components/RuleCountControls';
import { SectionHeading } from '../components/SectionHeading';

export type RuleSectionProps = {
  ruleLabel: string;
  onRulePresetsOpen: () => void;
};

export function RuleSection({
  ruleLabel,
  onRulePresetsOpen,
}: RuleSectionProps) {
  return (
    <div className="control-group">
      <SectionHeading icon={Binary}>Rule</SectionHeading>
      <div className="rule-summary">
        <span>{ruleLabel}</span>
        <button type="button" className="secondary-action" onClick={onRulePresetsOpen}>
          Presets
        </button>
      </div>

      <RuleCountControls />
    </div>
  );
}

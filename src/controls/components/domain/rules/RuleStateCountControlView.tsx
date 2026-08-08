import {
  getRefractoryStateCount,
  MAX_RULE_STATE_COUNT,
  MIN_RULE_STATE_COUNT,
} from '../../../../simulation/rules/ruleStateCount';
import { ControlSummary } from '../../layout/ControlSummary';
import { NumericInput } from '../../ui/NumericInput';
import './RuleStateCountControlView.css';

export type RuleStateCountControlViewProps = {
  ariaLabel: string;
  stateCount: number;
  onChange: (stateCount: number) => void;
};

export function RuleStateCountControlView({
  ariaLabel,
  stateCount,
  onChange,
}: RuleStateCountControlViewProps) {
  const input = (
    <NumericInput
      aria-label={ariaLabel}
      className="rule-state-count-input"
      max={MAX_RULE_STATE_COUNT}
      min={MIN_RULE_STATE_COUNT}
      value={stateCount}
      onChange={onChange}
    />
  );

  return (
    <ControlSummary
      className="rule-state-count-summary"
      detail={formatRefractoryStateCount(stateCount)}
      title="States"
    >
      {input}
    </ControlSummary>
  );
}

function formatRefractoryStateCount(stateCount: number) {
  const refractoryStateCount = getRefractoryStateCount(stateCount);

  return `C${stateCount} · ${refractoryStateCount} refractory ${
    refractoryStateCount === 1 ? 'state' : 'states'
  }`;
}

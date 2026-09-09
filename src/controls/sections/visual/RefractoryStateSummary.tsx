import { EyeOff } from 'lucide-react';
import { getRefractoryStateCount } from '../../../simulation/rules/ruleStateCount';
import { StatusIcon } from '../../components/ui/StatusIcon';
import './RefractoryStateSummary.css';

const NO_VISIBLE_STATES_MESSAGE =
  'Refractory settings are retained and become visible with C3+.';

export type RefractoryStateSummaryProps = {
  stateCount: number;
};

export function RefractoryStateSummary({
  stateCount,
}: RefractoryStateSummaryProps) {
  const refractoryStateCount = getRefractoryStateCount(stateCount);

  if (refractoryStateCount > 0) {
    return (
      <>
        C{stateCount} · {refractoryStateCount}{' '}
        {refractoryStateCount === 1 ? 'state' : 'states'}
      </>
    );
  }

  return (
    <span className="refractory-state-summary">
      <span className="refractory-state-summary-text">
        No visible states in C{stateCount}
      </span>
      <StatusIcon
        icon={EyeOff}
        label={NO_VISIBLE_STATES_MESSAGE}
      />
    </span>
  );
}

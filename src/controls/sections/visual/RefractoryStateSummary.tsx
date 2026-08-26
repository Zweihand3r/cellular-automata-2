import { EyeOff } from 'lucide-react';
import { useRef, useState } from 'react';
import { getRefractoryStateCount } from '../../../simulation/rules/ruleStateCount';
import { FloatingTooltip } from '../../components/ui/FloatingTooltip';
import './RefractoryStateSummary.css';

const NO_VISIBLE_STATES_MESSAGE =
  'Refractory settings are retained and become visible with C3+.';

export type RefractoryStateSummaryProps = {
  stateCount: number;
};

export function RefractoryStateSummary({
  stateCount,
}: RefractoryStateSummaryProps) {
  const iconRef = useRef<HTMLSpanElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const refractoryStateCount = getRefractoryStateCount(stateCount);

  if (refractoryStateCount > 0) {
    return (
      <>
        C{stateCount} · {refractoryStateCount}{' '}
        {refractoryStateCount === 1 ? 'state' : 'states'}
      </>
    );
  }

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltip = () => setIsTooltipVisible(true);

  return (
    <span className="refractory-state-summary">
      <span className="refractory-state-summary-text">
        No visible states in C{stateCount}
      </span>
      <span
        ref={iconRef}
        aria-label={NO_VISIBLE_STATES_MESSAGE}
        className="refractory-state-summary-icon"
        role="img"
        tabIndex={0}
        onBlur={hideTooltip}
        onFocus={showTooltip}
        onPointerEnter={showTooltip}
        onPointerLeave={hideTooltip}
      >
        <EyeOff aria-hidden="true" strokeWidth={2.4} />
      </span>
      <FloatingTooltip
        anchorRef={iconRef}
        label={NO_VISIBLE_STATES_MESSAGE}
        visible={isTooltipVisible}
      />
    </span>
  );
}

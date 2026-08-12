import {
  getRuleNeighborhoodOffsetKey,
  getRuleNeighborhoodRange,
  type RuleNeighborhoodOffset,
} from '../../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { Toggle } from '../../ui/Toggle';
import './RuleNeighborhoodMask.css';

const MASK_COORDINATES = [-2, -1, 0, 1, 2] as const;

export function RuleNeighborhoodMask() {
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const toggleOffset = useInstrumentStore(
    (state) => state.toggleRuleNeighborhoodMaskOffset,
  );
  const activeOffsetKeys = new Set(
    ruleNeighborhoodMask.offsets.map(getRuleNeighborhoodOffsetKey),
  );
  const range = getRuleNeighborhoodRange(ruleNeighborhoodMask);

  return (
    <section className="rule-neighborhood-mask">
      <div className="rule-neighborhood-mask-heading">
        <span>Neighborhood Mask</span>
        <span className="rule-neighborhood-mask-summary">
          {ruleNeighborhoodMask.offsets.length}
          {' '}
          {ruleNeighborhoodMask.offsets.length === 1 ? 'neighbor' : 'neighbors'}
          {' · '}
          R{range}
        </span>
      </div>
      <div
        aria-label="Editable neighborhood mask"
        className="rule-neighborhood-mask-grid"
        role="group"
      >
        {MASK_COORDINATES.flatMap((y) =>
          MASK_COORDINATES.map((x) => {
            const offset = [x, y] as RuleNeighborhoodOffset;
            const isCenter = x === 0 && y === 0;
            const isActive = activeOffsetKeys.has(
              getRuleNeighborhoodOffsetKey(offset),
            );
            const label = isCenter
              ? 'Current cell'
              : `Neighbor offset ${x}, ${y}`;

            if (isCenter) {
              return (
                <div
                  key={`${x},${y}`}
                  aria-hidden="true"
                  className="rule-neighborhood-mask-cell is-center"
                  title={label}
                >
                  <span aria-hidden="true" />
                </div>
              );
            }

            const isOnlyActiveOffset = isActive
              && ruleNeighborhoodMask.offsets.length === 1;

            return (
              <Toggle
                key={`${x},${y}`}
                aria-label={`${label}${isOnlyActiveOffset ? '. At least one neighbor is required.' : ''}`}
                className="rule-neighborhood-mask-cell"
                disabled={isOnlyActiveOffset}
                pressed={isActive}
                onToggle={() => toggleOffset(offset)}
              />
            );
          }),
        )}
      </div>
    </section>
  );
}

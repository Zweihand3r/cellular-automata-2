import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { FloatingTooltip } from '../../ui/FloatingTooltip';
import { Toggle } from '../../ui/Toggle';
import {
  InlineActionButton,
  InlineActionGroup,
} from '../../ui/InlineActionGroup';
import './RuleCountRow.css';

type PaintGesture<Count extends number> = {
  counts: Set<Count>;
  pointerId: number;
  selected: boolean;
  visited: Set<Count>;
};

export type RuleCountCaution<Count extends number> = {
  active: boolean;
  count: Count;
  message: string;
};

export type RuleCountRowProps<Count extends number> = {
  activeCounts: readonly Count[];
  caution?: RuleCountCaution<Count>;
  label: string;
  maxActiveCount?: number;
  neighborCounts: readonly Count[];
  onChangeCounts: (counts: Count[]) => void;
};

export function RuleCountRow<Count extends number>({
  activeCounts,
  caution,
  label,
  maxActiveCount,
  neighborCounts,
  onChangeCounts,
}: RuleCountRowProps<Count>) {
  const gestureRef = useRef<PaintGesture<Count> | null>(null);
  const suppressClickRef = useRef(false);
  const availableCounts = maxActiveCount === undefined
    ? neighborCounts
    : neighborCounts.filter((count) => count <= maxActiveCount);
  const inactiveActiveCounts = maxActiveCount === undefined
    ? []
    : activeCounts.filter((count) => count > maxActiveCount);

  useEffect(() => {
    const finishGesture = (event: PointerEvent) => {
      if (gestureRef.current?.pointerId === event.pointerId) {
        gestureRef.current = null;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };

    window.addEventListener('pointercancel', finishGesture);
    window.addEventListener('pointerup', finishGesture);

    return () => {
      window.removeEventListener('pointercancel', finishGesture);
      window.removeEventListener('pointerup', finishGesture);
    };
  }, []);

  const applyGestureCount = (count: Count) => {
    const gesture = gestureRef.current;

    if (!gesture || gesture.visited.has(count)) {
      return;
    }

    gesture.visited.add(count);

    if (gesture.selected) {
      gesture.counts.add(count);
    } else {
      gesture.counts.delete(count);
    }

    onChangeCounts(
      neighborCounts.filter((neighborCount) =>
        gesture.counts.has(neighborCount)
      ),
    );
  };

  const beginGesture = (
    event: ReactPointerEvent<HTMLButtonElement>,
    count: Count,
    isActive: boolean,
  ) => {
    if (event.button !== 0 || !event.isPrimary) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    gestureRef.current = {
      counts: new Set(activeCounts),
      pointerId: event.pointerId,
      selected: !isActive,
      visited: new Set(),
    };
    suppressClickRef.current = true;
    applyGestureCount(count);
  };

  const toggleCount = (count: Count) => {
    const nextCounts = activeCounts.includes(count)
      ? activeCounts.filter((activeCount) => activeCount !== count)
      : [...activeCounts, count];

    onChangeCounts(
      neighborCounts.filter((neighborCount) =>
        nextCounts.includes(neighborCount)
      ),
    );
  };

  return (
    <div className="rule-count-row">
      <div className="rule-count-heading">
        <span className="rule-count-label">
          <span>{label}</span>
          {inactiveActiveCounts.length > 0 && (
            <span
              className="rule-count-inactive-summary"
              title="These counts cannot occur with the current neighborhood mask"
            >
              {inactiveActiveCounts.length} inactive
            </span>
          )}
        </span>
        <InlineActionGroup ariaLabel={`${label} count actions`}>
          <InlineActionButton
            aria-label={`Clear ${label.toLowerCase()} counts`}
            disabled={activeCounts.length === 0}
            onClick={() => onChangeCounts([])}
          >
            Clear
          </InlineActionButton>
          <InlineActionButton
            aria-label={`Select all ${label.toLowerCase()} counts`}
            disabled={availableCounts.every((count) => activeCounts.includes(count))}
            onClick={() => onChangeCounts(sortCounts([
              ...availableCounts,
              ...inactiveActiveCounts,
            ]))}
          >
            All
          </InlineActionButton>
          <InlineActionButton
            aria-label={`Invert ${label.toLowerCase()} counts`}
            onClick={() => onChangeCounts(sortCounts(
              [
                ...availableCounts.filter(
                  (count) => !activeCounts.includes(count),
                ),
                ...inactiveActiveCounts,
              ],
            ))}
          >
            Invert
          </InlineActionButton>
        </InlineActionGroup>
      </div>
      <div
        aria-label={`${label} neighbor counts`}
        className="rule-count-grid"
        role="group"
        style={{
          gridTemplateColumns:
            `repeat(${Math.min(neighborCounts.length, 9)}, minmax(0, 1fr))`,
        }}
      >
        {neighborCounts.map((count) => {
          const isActive = activeCounts.includes(count);
          const isInactive = maxActiveCount !== undefined
            && count > maxActiveCount;
          const isCautionedCount = caution?.count === count;
          const handlePointerDown = (
            event: ReactPointerEvent<HTMLButtonElement>,
          ) => beginGesture(event, count, isActive);
          const handlePointerEnter = (
            event: ReactPointerEvent<HTMLButtonElement>,
          ) => {
            if (gestureRef.current?.pointerId === event.pointerId) {
              applyGestureCount(count);
            }
          };
          const handleToggle = () => {
            if (suppressClickRef.current) {
              suppressClickRef.current = false;
            } else {
              toggleCount(count);
            }
          };

          if (!isCautionedCount || !caution) {
            return (
              <Toggle
                key={count}
                aria-label={isInactive
                  ? `${count}. Inactive with the current neighborhood mask.`
                  : String(count)}
                className={[
                  'rule-count-toggle',
                  isInactive ? 'is-inactive' : '',
                ].filter(Boolean).join(' ')}
                pressed={isActive}
                title={isInactive
                  ? 'Inactive with the current neighborhood mask'
                  : undefined}
                onPointerDown={handlePointerDown}
                onPointerEnter={handlePointerEnter}
                onToggle={handleToggle}
              >
                {count}
              </Toggle>
            );
          }

          return (
            <CautionedRuleCountToggle
              key={count}
              cautionActive={caution.active}
              cautionMessage={caution.message}
              count={count}
              pressed={isActive}
              onPointerDown={handlePointerDown}
              onPointerEnter={handlePointerEnter}
              onToggle={handleToggle}
            />
          );
        })}
      </div>
    </div>
  );
}

function sortCounts<Count extends number>(counts: readonly Count[]) {
  return [...counts].sort((left, right) => left - right);
}

type CautionedRuleCountToggleProps = {
  cautionActive: boolean;
  cautionMessage: string;
  count: number;
  pressed: boolean;
  onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerEnter: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onToggle: () => void;
};

function CautionedRuleCountToggle({
  cautionActive,
  cautionMessage,
  count,
  onPointerDown,
  onPointerEnter,
  onToggle,
  pressed,
}: CautionedRuleCountToggleProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [hasVisibleFocus, setHasVisibleFocus] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [tooltipDismissed, setTooltipDismissed] = useState(false);
  const tooltipVisible =
    (hasVisibleFocus || isHovered) && !tooltipDismissed;
  const className = [
    'rule-count-toggle',
    'has-caution',
    cautionActive ? 'is-caution-selected' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <Toggle
        ref={buttonRef}
        aria-label={`${count}. ${cautionMessage}`}
        className={className}
        pressed={pressed}
        onBlur={() => setHasVisibleFocus(false)}
        onFocus={(event) => {
          const focusVisible = event.currentTarget.matches(':focus-visible');

          setHasVisibleFocus(focusVisible);
          if (focusVisible) {
            setTooltipDismissed(false);
          }
        }}
        onPointerDown={(event) => {
          setHasVisibleFocus(false);
          onPointerDown(event);
        }}
        onPointerEnter={(event) => {
          setIsHovered(true);
          setTooltipDismissed(false);
          onPointerEnter(event);
        }}
        onPointerLeave={() => setIsHovered(false)}
        onToggle={() => {
          setTooltipDismissed(true);
          onToggle();
        }}
      >
        {count}
      </Toggle>
      <FloatingTooltip
        anchorRef={buttonRef}
        visible={tooltipVisible}
        warning={cautionMessage}
      />
    </>
  );
}

import {
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useTogglePaintGesture } from '../../../hooks/useTogglePaintGesture';
import { FloatingTooltip } from '../../ui/FloatingTooltip';
import { Toggle } from '../../ui/Toggle';
import {
  InlineActionButton,
  InlineActionGroup,
} from '../../ui/InlineActionGroup';
import './RuleCountRow.css';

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
  const availableCounts = maxActiveCount === undefined
    ? neighborCounts
    : neighborCounts.filter((count) => count <= maxActiveCount);
  const inactiveActiveCounts = maxActiveCount === undefined
    ? []
    : activeCounts.filter((count) => count > maxActiveCount);

  const {
    beginGesture,
    continueGesture,
    toggleItem,
  } = useTogglePaintGesture({
    activeItems: activeCounts,
    items: neighborCounts,
    onChangeItems: onChangeCounts,
  });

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
          ) => continueGesture(event, count);
          const handleToggle = () => toggleItem(count);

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

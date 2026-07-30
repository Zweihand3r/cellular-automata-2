import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Toggle } from '../../ui/Toggle';
import './RuleCountRow.css';

type PaintGesture<Count extends number> = {
  counts: Set<Count>;
  pointerId: number;
  selected: boolean;
  visited: Set<Count>;
};

export type RuleCountRowProps<Count extends number> = {
  activeCounts: readonly Count[];
  label: string;
  neighborCounts: readonly Count[];
  onChangeCounts: (counts: Count[]) => void;
};

export function RuleCountRow<Count extends number>({
  activeCounts,
  label,
  neighborCounts,
  onChangeCounts,
}: RuleCountRowProps<Count>) {
  const gestureRef = useRef<PaintGesture<Count> | null>(null);
  const suppressClickRef = useRef(false);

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
        <span>{label}</span>
        <span
          aria-label={`${label} count actions`}
          className="rule-count-actions"
          role="group"
        >
          <button
            aria-label={`Clear ${label.toLowerCase()} counts`}
            type="button"
            className="rule-count-action"
            disabled={activeCounts.length === 0}
            onClick={() => onChangeCounts([])}
          >
            Clear
          </button>
          <button
            aria-label={`Select all ${label.toLowerCase()} counts`}
            type="button"
            className="rule-count-action"
            disabled={activeCounts.length === neighborCounts.length}
            onClick={() => onChangeCounts([...neighborCounts])}
          >
            All
          </button>
          <button
            aria-label={`Invert ${label.toLowerCase()} counts`}
            type="button"
            className="rule-count-action"
            onClick={() => onChangeCounts(
              neighborCounts.filter((count) => !activeCounts.includes(count)),
            )}
          >
            Invert
          </button>
        </span>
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

          return (
            <Toggle
              key={count}
              className="rule-count-toggle"
              pressed={isActive}
              onPointerDown={(event) =>
                beginGesture(event, count, isActive)
              }
              onPointerEnter={(event) => {
                if (gestureRef.current?.pointerId === event.pointerId) {
                  applyGestureCount(count);
                }
              }}
              onToggle={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                } else {
                  toggleCount(count);
                }
              }}
            >
              {count}
            </Toggle>
          );
        })}
      </div>
    </div>
  );
}

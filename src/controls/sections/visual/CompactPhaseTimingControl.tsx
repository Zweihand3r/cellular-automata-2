import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { MAX_PHASE_LENGTH_STEPS } from '../../../constants/visualPresets';
import { clamp } from '../../../utilities/numberUtils';
import { Slider } from '../../components/Slider';
import './CompactPhaseTimingControl.css';

const LENGTH_SLIDER_MAX = 1000;
const POPOVER_GAP = 6;
const VIEWPORT_PADDING = 8;

export type CompactPhaseTimingControlProps = {
  length: number;
  loop: boolean;
  phaseName: 'Age' | 'Decay';
  stopCount: number;
  onLengthChange: (length: number) => void;
  onLoopChange: (loop: boolean) => void;
};

export function CompactPhaseTimingControl({
  length,
  loop,
  onLengthChange,
  onLoopChange,
  phaseName,
  stopCount,
}: CompactPhaseTimingControlProps) {
  const [isLengthOpen, setIsLengthOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState({ left: 0, top: 0 });
  const lengthTriggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const sliderValue = phaseLengthToSliderValue(length);

  const closeLengthPopover = useCallback(() => {
    setIsLengthOpen(false);
    lengthTriggerRef.current?.focus();
  }, []);

  const updatePopoverPosition = useCallback(() => {
    const trigger = lengthTriggerRef.current;
    const popover = popoverRef.current;

    if (!trigger || !popover) {
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const maxLeft = window.innerWidth - popoverRect.width - VIEWPORT_PADDING;
    const maxTop = window.innerHeight - popoverRect.height - VIEWPORT_PADDING;
    const left = clamp(
      triggerRect.right - popoverRect.width,
      VIEWPORT_PADDING,
      Math.max(VIEWPORT_PADDING, maxLeft),
    );
    const belowTop = triggerRect.bottom + POPOVER_GAP;
    const top = belowTop <= maxTop
      ? belowTop
      : clamp(
          triggerRect.top - popoverRect.height - POPOVER_GAP,
          VIEWPORT_PADDING,
          Math.max(VIEWPORT_PADDING, maxTop),
        );

    setPopoverPosition({ left, top });
  }, []);

  useLayoutEffect(() => {
    if (!isLengthOpen) {
      return;
    }

    updatePopoverPosition();

    const resizeObserver = new ResizeObserver(updatePopoverPosition);

    if (popoverRef.current) {
      resizeObserver.observe(popoverRef.current);
    }

    window.addEventListener('resize', updatePopoverPosition);
    window.addEventListener('scroll', updatePopoverPosition, true);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updatePopoverPosition);
      window.removeEventListener('scroll', updatePopoverPosition, true);
    };
  }, [isLengthOpen, updatePopoverPosition]);

  useEffect(() => {
    if (!isLengthOpen) {
      return;
    }

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node | null;

      if (
        target &&
        (lengthTriggerRef.current?.contains(target) ||
          popoverRef.current?.contains(target))
      ) {
        return;
      }

      closeLengthPopover();
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();
      closeLengthPopover();
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [closeLengthPopover, isLengthOpen]);

  return (
    <>
      <span className="compact-phase-timing-control">
        <button
          ref={lengthTriggerRef}
          aria-expanded={isLengthOpen}
          aria-haspopup="dialog"
          aria-label={`Adjust ${phaseName.toLowerCase()} length, ${length} steps`}
          className="compact-phase-timing-link"
          title={`Adjust ${phaseName.toLowerCase()} length`}
          type="button"
          onClick={() => setIsLengthOpen((isOpen) => !isOpen)}
        >
          {length} steps
        </button>
        <span aria-hidden="true"> · </span>
        <button
          aria-label={`${phaseName} gradient ${loop ? 'loops' : 'holds'}. Toggle ${
            loop ? 'hold' : 'loop'
          }`}
          aria-pressed={loop}
          className="compact-phase-timing-link"
          title={`${loop ? 'Hold' : 'Loop'} ${phaseName.toLowerCase()} gradient`}
          type="button"
          onClick={() => onLoopChange(!loop)}
        >
          {loop ? 'loop' : 'hold'}
        </button>
        <span aria-hidden="true"> · </span>
        <span>{stopCount} stops</span>
      </span>

      {isLengthOpen && createPortal(
        <div
          ref={popoverRef}
          aria-label={`${phaseName} gradient length`}
          className="compact-phase-length-popover"
          role="dialog"
          style={popoverPosition}
          tabIndex={-1}
        >
          <div className="compact-phase-length-heading">
            <span>{phaseName} length</span>
            <output>{length} steps</output>
          </div>
          <Slider
            autoFocus
            aria-label={`${phaseName} gradient length`}
            aria-valuetext={`${length} steps`}
            max={LENGTH_SLIDER_MAX}
            min="0"
            step="1"
            value={sliderValue}
            onChange={(event) => {
              onLengthChange(
                sliderValueToPhaseLength(Number(event.currentTarget.value)),
              );
            }}
          />
        </div>,
        document.body,
      )}
    </>
  );
}

function phaseLengthToSliderValue(length: number) {
  const safeLength = clamp(length, 1, MAX_PHASE_LENGTH_STEPS);

  return Math.round(
    Math.log(safeLength) /
      Math.log(MAX_PHASE_LENGTH_STEPS) *
      LENGTH_SLIDER_MAX,
  );
}

function sliderValueToPhaseLength(value: number) {
  const progress = clamp(value, 0, LENGTH_SLIDER_MAX) / LENGTH_SLIDER_MAX;

  return Math.round(
    Math.exp(progress * Math.log(MAX_PHASE_LENGTH_STEPS)),
  );
}

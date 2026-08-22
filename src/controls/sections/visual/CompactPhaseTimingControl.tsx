import { createPortal } from 'react-dom';
import { MAX_PHASE_LENGTH_STEPS } from '../../../constants/visualPresets';
import { clamp } from '../../../utilities/numberUtils';
import { Slider } from '../../components/ui/Slider';
import { useAnchoredPopover } from '../../hooks/useAnchoredPopover';
import './CompactPhaseTimingControl.css';

const LENGTH_SLIDER_MAX = 1000;

export type CompactPhaseTimingControlProps = {
  length: number;
  loop: boolean;
  phaseName: 'Age' | 'Trails';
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
  const sliderValue = phaseLengthToSliderValue(length);
  const {
    closePopover,
    isOpen: isLengthOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef: lengthTriggerRef,
  } = useAnchoredPopover();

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
          onClick={(event) => {
            if (isLengthOpen) {
              closePopover();
              return;
            }

            openPopover({ focusPopover: event.detail === 0 });
          }}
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
          style={position}
          tabIndex={-1}
        >
          <div className="compact-phase-length-heading">
            <span>{phaseName} length</span>
            <output>{length} steps</output>
          </div>
          <Slider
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

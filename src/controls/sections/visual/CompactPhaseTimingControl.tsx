import type { TrailOnset } from '../../../constants/visualLayers';
import {
  PHASE_LENGTH_SLIDER_MAX,
  phaseLengthToSliderValue,
  sliderValueToPhaseLength,
} from '../../components/domain/visual/phaseLengthSlider';
import { PopoverTrigger } from '../../components/ui/PopoverTrigger';
import { Slider } from '../../components/ui/Slider';
import './CompactPhaseTimingControl.css';

export type CompactPhaseTimingControlProps = {
  length: number;
  loop: boolean;
  phaseName: 'Age' | 'Trails';
  stopCount?: number;
  trailOnset?: TrailOnset;
  onLengthChange: (length: number) => void;
  onLoopChange: (loop: boolean) => void;
  onTrailOnsetToggle?: () => void;
};

export function CompactPhaseTimingControl({
  length,
  loop,
  onLengthChange,
  onLoopChange,
  onTrailOnsetToggle,
  phaseName,
  stopCount,
  trailOnset,
}: CompactPhaseTimingControlProps) {
  const sliderValue = phaseLengthToSliderValue(length);
  const lengthPopoverLabel = `${phaseName} gradient length`;

  return (
    <span className="compact-phase-timing-control">
      <PopoverTrigger
        popoverClassName="compact-phase-length-popover"
        popoverLabel={lengthPopoverLabel}
        renderTrigger={({
          ariaControls,
          ariaExpanded,
          ariaHasPopup,
          disabled,
          onClick,
          triggerRef,
        }) => (
          <button
            ref={triggerRef}
            aria-controls={ariaControls}
            aria-expanded={ariaExpanded}
            aria-haspopup={ariaHasPopup}
            aria-label={`Adjust ${phaseName.toLowerCase()} length, ${length} steps`}
            className="compact-phase-timing-link"
            disabled={disabled}
            title={`Adjust ${phaseName.toLowerCase()} length`}
            type="button"
            onClick={onClick}
          >
            {length} steps
          </button>
        )}
      >
        <div className="compact-phase-length-heading">
          <span>{phaseName} length</span>
          <output>{length} steps</output>
        </div>
        <Slider
          aria-label={lengthPopoverLabel}
          aria-valuetext={`${length} steps`}
          max={PHASE_LENGTH_SLIDER_MAX}
          min="0"
          step="1"
          value={sliderValue}
          onChange={(event) => {
            onLengthChange(
              sliderValueToPhaseLength(Number(event.currentTarget.value)),
            );
          }}
        />
      </PopoverTrigger>
      <span aria-hidden="true">{' \u00b7 '}</span>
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
      {trailOnset !== undefined && onTrailOnsetToggle && (
        <>
          <span aria-hidden="true">{' \u00b7 '}</span>
          <button
            aria-label={`Trails begin ${trailOnset === 'at-death' ? 'at death' : 'after refractory'}. Toggle onset`}
            className="compact-phase-timing-link"
            title="Toggle trails onset"
            type="button"
            onClick={onTrailOnsetToggle}
          >
            {/* The compact row clips longer text; the label above spells it out. */}
            {trailOnset === 'at-death' ? 'at death' : 'after refr.'}
          </button>
        </>
      )}
      {stopCount !== undefined && (
        <>
          <span aria-hidden="true">{' \u00b7 '}</span>
          <span>{stopCount} stops</span>
        </>
      )}
    </span>
  );
}

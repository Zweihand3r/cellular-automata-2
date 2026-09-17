import { ArrowLeft, Repeat2 } from 'lucide-react';
import type { VisualTimingLayer } from '../../../toolbarContext';
import { useToolbarContextDismissal } from '../../../hooks/useToolbarContextDismissal';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { ToolbarSliderField } from '../../ui/ToolbarSliderField';
import { ToolbarToggle } from '../../ui/ToolbarToggle';
import {
  PHASE_LENGTH_SLIDER_MAX,
  phaseLengthToSliderValue,
  sliderValueToPhaseLength,
} from './phaseLengthSlider';
import './VisualTimingToolbarContext.css';

export function VisualTimingToolbarContext({
  autoFocus = false,
  layer,
  length,
  loop,
  onLengthChange,
  onLoopChange,
  onRequestClose,
}: {
  autoFocus?: boolean;
  layer: VisualTimingLayer;
  length: number;
  loop: boolean;
  onLengthChange: (length: number) => void;
  onLoopChange: (loop: boolean) => void;
  onRequestClose: (restoreFocus?: boolean) => void;
}) {
  const phaseName = layer === 'age' ? 'Age' : 'Trails';
  const {
    rootRef,
    onPointerDownCapture,
    onPointerEnter,
    onPointerLeave,
  } = useToolbarContextDismissal({
    autoFocus,
    initialFocusSelector: 'button:not(:disabled), input:not(:disabled)',
    onRequestClose,
  });

  return (
    <div
      ref={rootRef}
      aria-label={`${phaseName} timing controls`}
      className="visual-timing-toolbar-context"
      role="group"
      onPointerDownCapture={onPointerDownCapture}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <ToolbarToggle
        label={`Loop ${phaseName.toLowerCase()} gradient`}
        pressed={loop}
        pressedLabel={`Hold ${phaseName.toLowerCase()} gradient`}
        onToggle={() => onLoopChange(!loop)}
      >
        <Repeat2 aria-hidden="true" size={16} strokeWidth={2.25} />
      </ToolbarToggle>

      <ToolbarSliderField
        ariaLabel={`${phaseName} gradient length`}
        ariaValueText={`${length} steps`}
        label={`${phaseName} length`}
        max={PHASE_LENGTH_SLIDER_MAX}
        min={0}
        output={length}
        step={1}
        value={phaseLengthToSliderValue(length)}
        onChange={(value) => {
          onLengthChange(sliderValueToPhaseLength(value));
        }}
      />

      <ToolbarButton
        label="Return to main toolbar"
        onClick={(event) => onRequestClose(event.detail === 0)}
      >
        <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
      </ToolbarButton>
    </div>
  );
}

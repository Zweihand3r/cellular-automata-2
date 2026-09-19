import { ArrowLeft, Repeat2 } from 'lucide-react';
import type { VisualTimingLayer } from '../../../toolbarContext';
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
  layer,
  length,
  loop,
  onLengthChange,
  onLoopChange,
  onRequestClose,
}: {
  layer: VisualTimingLayer;
  length: number;
  loop: boolean;
  onLengthChange: (length: number) => void;
  onLoopChange: (loop: boolean) => void;
  onRequestClose: (restoreFocus?: boolean) => void;
}) {
  const phaseName = layer === 'age' ? 'Age' : 'Trails';
  return (
    <div
      aria-label={`${phaseName} timing controls`}
      className="visual-timing-toolbar-context"
      role="group"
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

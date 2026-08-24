import { Timer } from 'lucide-react';
import { ToolbarSliderPopover } from '../../ui/ToolbarSliderPopover';
import {
  PHASE_LENGTH_SLIDER_MAX,
  phaseLengthToSliderValue,
  sliderValueToPhaseLength,
} from './phaseLengthSlider';

export type PhaseLengthToolbarControlProps = {
  length: number;
  phaseName: 'Age' | 'Trails';
  size?: number | string;
  onLengthChange: (length: number) => void;
};

export function PhaseLengthToolbarControl({
  length,
  phaseName,
  size,
  onLengthChange,
}: PhaseLengthToolbarControlProps) {
  const lowerCasePhaseName = phaseName.toLowerCase();

  return (
    <ToolbarSliderPopover
      ariaValueText={`${length} steps`}
      icon={Timer}
      label={`Adjust ${lowerCasePhaseName} length, ${length} steps`}
      max={PHASE_LENGTH_SLIDER_MAX}
      min={0}
      output={`${length} steps`}
      popoverLabel={`${phaseName} gradient length`}
      size={size}
      step={1}
      value={phaseLengthToSliderValue(length)}
      onChange={(value) => onLengthChange(sliderValueToPhaseLength(value))}
    />
  );
}

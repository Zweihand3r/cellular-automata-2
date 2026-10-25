import { Gauge } from 'lucide-react';
import { MAX_FLY_CAMERA_SPEED, MIN_FLY_CAMERA_SPEED } from '../../../../constants/camera';
import { ToolbarSliderPopover } from '../../ui/ToolbarSliderPopover';

export function FlyCameraSpeedToolbarControl({
  speed,
  onChange,
}: {
  speed: number;
  onChange: (value: number) => void;
}) {
  return (
    <ToolbarSliderPopover
      ariaValueText={`${speed.toFixed(1)} units per second`}
      icon={Gauge}
      label={`Adjust fly camera speed, ${speed.toFixed(1)} units per second`}
      min={MIN_FLY_CAMERA_SPEED}
      max={MAX_FLY_CAMERA_SPEED}
      output={`${speed.toFixed(1)} u/s`}
      popoverLabel="Fly speed"
      step={0.1}
      value={speed}
      onChange={onChange}
    />
  );
}

import {
  MAX_FLY_CAMERA_ACCELERATION,
  MAX_FLY_CAMERA_BRAKING,
  MAX_FLY_CAMERA_SPEED,
  MIN_FLY_CAMERA_ACCELERATION,
  MIN_FLY_CAMERA_BRAKING,
  MIN_FLY_CAMERA_SPEED,
  type FlyCameraSettings,
} from '../../../../constants/camera';
import { ControlRow } from '../../layout/ControlRow';
import { Slider } from '../../ui/Slider';

export function FlyCameraControls({
  settings,
  onSpeedChange,
  onAccelerationChange,
  onBrakingChange,
}: {
  settings: FlyCameraSettings;
  onSpeedChange: (value: number) => void;
  onAccelerationChange: (value: number) => void;
  onBrakingChange: (value: number) => void;
}) {
  return (
    <>
      <ControlRow>
        <span>Fly speed</span>
        <Slider
          aria-label="Fly camera speed"
          min={MIN_FLY_CAMERA_SPEED}
          max={MAX_FLY_CAMERA_SPEED}
          step={0.1}
          value={settings.speed}
          valueInput={{ ariaLabel: 'Fly camera speed value', onChange: onSpeedChange, suffix: 'u/s' }}
        />
      </ControlRow>
      <ControlRow>
        <span>Fly acceleration</span>
        <Slider
          aria-label="Fly camera acceleration"
          min={MIN_FLY_CAMERA_ACCELERATION}
          max={MAX_FLY_CAMERA_ACCELERATION}
          step={0.25}
          value={settings.acceleration}
          valueInput={{ ariaLabel: 'Fly camera acceleration value', onChange: onAccelerationChange, suffix: '×/s' }}
        />
      </ControlRow>
      <ControlRow>
        <span>Fly braking</span>
        <Slider
          aria-label="Fly camera braking"
          min={MIN_FLY_CAMERA_BRAKING}
          max={MAX_FLY_CAMERA_BRAKING}
          step={0.1}
          value={settings.braking}
          valueInput={{ ariaLabel: 'Fly camera braking value', onChange: onBrakingChange, suffix: '×/s' }}
        />
      </ControlRow>
    </>
  );
}

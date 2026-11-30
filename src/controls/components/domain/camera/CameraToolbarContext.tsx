import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  MAX_FLY_CAMERA_SPEED,
  MIN_FLY_CAMERA_SPEED,
} from '../../../../constants/camera';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { ToolbarSliderField } from '../../ui/ToolbarSliderField';
import './CameraToolbarContext.css';

export function CameraToolbarContext({
  speed,
  settingsControls,
  onSpeedChange,
  onReset,
  onRequestClose,
}: {
  speed: number;
  settingsControls?: ReactNode;
  onSpeedChange: (value: number) => void;
  onReset: () => void;
  onRequestClose: (restoreFocus?: boolean) => void;
}) {
  return (
    <div className="camera-toolbar-context">
      <div
        aria-label="Camera controls"
        className="camera-toolbar-controls"
        role="group"
      >
        <ToolbarSliderField
          ariaLabel="Fly camera speed"
          ariaValueText={`${speed.toFixed(1)} units per second`}
          label="Fly speed"
          min={MIN_FLY_CAMERA_SPEED}
          max={MAX_FLY_CAMERA_SPEED}
          step={0.1}
          output={`${speed.toFixed(1)}/s`}
          value={speed}
          onChange={onSpeedChange}
        />
        {settingsControls}
        <ToolbarButton
          className="camera-toolbar-icon-action"
          label="Reset camera view"
          onClick={onReset}
        >
          <RotateCcw aria-hidden="true" size={18} strokeWidth={2.25} />
        </ToolbarButton>
        <ToolbarButton
          className="camera-toolbar-icon-action"
          label="Return to main toolbar"
          onClick={(event) => onRequestClose(event.detail === 0)}
        >
          <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
        </ToolbarButton>
      </div>
    </div>
  );
}

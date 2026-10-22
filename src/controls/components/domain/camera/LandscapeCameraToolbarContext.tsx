import { ArrowLeft, RotateCcw } from 'lucide-react';
import {
  LANDSCAPE_CAMERA_PROJECTION_OPTIONS,
  type LandscapeCameraProjection,
} from '../../../../constants/landscape';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { ToolbarSelect } from '../../ui/select/ToolbarSelect';
import './LandscapeCameraToolbarContext.css';

export function LandscapeCameraToolbarContext({
  projection,
  onProjectionChange,
  onReset,
  onRequestClose,
}: {
  projection: LandscapeCameraProjection;
  onProjectionChange: (projection: LandscapeCameraProjection) => void;
  onReset: () => void;
  onRequestClose: (restoreFocus?: boolean) => void;
}) {
  return (
    <div aria-label="Landscape camera controls" className="landscape-camera-toolbar-context" role="group">
      <ToolbarSelect
        ariaLabel="Landscape camera projection"
        options={LANDSCAPE_CAMERA_PROJECTION_OPTIONS}
        value={projection}
        onChange={onProjectionChange}
      />
      <ToolbarButton label="Reset landscape camera" text="Reset" onClick={onReset}>
        <RotateCcw aria-hidden="true" size={18} strokeWidth={2.25} />
      </ToolbarButton>
      <ToolbarButton label="Return to main toolbar" onClick={(event) => onRequestClose(event.detail === 0)}>
        <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
      </ToolbarButton>
    </div>
  );
}

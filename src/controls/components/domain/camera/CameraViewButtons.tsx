import type { LucideIcon } from 'lucide-react';
import { PLANE_CAMERA_VIEWS, type PlaneCameraPreset } from '../../../../constants/camera';
import { ButtonGroup, ButtonGroupButton } from '../../ui/ButtonGroup';
import {
  ViewAerialIcon,
  ViewCornerIcon,
  ViewObliqueIcon,
  ViewOverheadIcon,
} from '../../ui/icons/CameraViewIcons';
import './CameraViewButtons.css';

const VIEW_ICONS = {
  overhead: ViewOverheadIcon,
  aerial: ViewAerialIcon,
  corner: ViewCornerIcon,
  oblique: ViewObliqueIcon,
} satisfies Record<PlaneCameraPreset, LucideIcon>;

export function CameraViewButtons({
  onChange,
}: {
  onChange: (view: PlaneCameraPreset) => void;
}) {
  return (
    <ButtonGroup ariaLabel="Camera view presets" className="camera-view-buttons" sizing="content">
      {PLANE_CAMERA_VIEWS.map(({ value, label }) => {
        const Icon: LucideIcon = VIEW_ICONS[value];
        return (
          <ButtonGroupButton
            key={value}
            aria-label={`${label} camera view`}
            title={label}
            icon={<Icon aria-hidden="true" strokeWidth={2} />}
            onClick={() => onChange(value)}
          />
        );
      })}
    </ButtonGroup>
  );
}

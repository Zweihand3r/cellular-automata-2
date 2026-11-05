import type { LucideIcon } from 'lucide-react';
import { PLANE_CAMERA_VIEWS, type PlaneCameraPreset } from '../../../../constants/camera';
import { ButtonGroup, ButtonGroupButton } from '../../ui/ButtonGroup';
import { CAMERA_VIEW_ICONS } from './cameraViewIcons';
import './CameraViewButtons.css';

type CameraViewButtonsProps = {
  onChange: (view: PlaneCameraPreset) => void;
};

export function CameraViewButtons(props: CameraViewButtonsProps) {
  return <CameraViewButtonsContent {...props} />;
}

export function CameraViewToolbarButtons(props: CameraViewButtonsProps) {
  return <CameraViewButtonsContent {...props} toolbar />;
}

function CameraViewButtonsContent({
  onChange,
  toolbar = false,
}: CameraViewButtonsProps & { toolbar?: boolean }) {
  return (
    <ButtonGroup
      as={toolbar ? 'span' : 'div'}
      ariaLabel="Camera view presets"
      className={toolbar ? 'camera-view-toolbar-buttons' : 'camera-view-buttons'}
      sizing="content"
    >
      {PLANE_CAMERA_VIEWS.map(({ value, label }) => {
        const Icon: LucideIcon = CAMERA_VIEW_ICONS[value];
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

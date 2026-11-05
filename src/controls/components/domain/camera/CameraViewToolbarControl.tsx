import { Video } from 'lucide-react';
import { PLANE_CAMERA_VIEWS, type PlaneCameraPreset } from '../../../../constants/camera';
import { ExpandingToolbarActionControl } from '../../ui/ExpandingToolbarActionControl';
import { CAMERA_VIEW_ICONS } from './cameraViewIcons';

/** Plane view presets as a compact expanding strip of one-shot actions. */
export function CameraViewToolbarControl({
  className,
  onExpandedChange,
  onViewSelect,
}: {
  className?: string;
  onExpandedChange: (expanded: boolean) => void;
  onViewSelect: (view: PlaneCameraPreset) => void;
}) {
  return (
    <ExpandingToolbarActionControl<PlaneCameraPreset>
      actions={PLANE_CAMERA_VIEWS.map(({ value, label }) => {
        const Icon = CAMERA_VIEW_ICONS[value];
        return {
          value,
          label: `${label} view`,
          icon: <Icon aria-hidden="true" size={18} strokeWidth={2} />,
        };
      })}
      className={className}
      expandLabel="Show camera views"
      icon={<Video aria-hidden="true" size={18} strokeWidth={2.25} />}
      label="Camera views"
      onExpandedChange={onExpandedChange}
      onSelect={onViewSelect}
    />
  );
}

import type { LucideIcon } from 'lucide-react';
import type { PlaneCameraPreset } from '../../../../constants/camera';
import {
  ViewAerialIcon,
  ViewCornerIcon,
  ViewObliqueIcon,
  ViewOverheadIcon,
} from '../../ui/icons/CameraViewIcons';

export const CAMERA_VIEW_ICONS = {
  overhead: ViewOverheadIcon,
  aerial: ViewAerialIcon,
  corner: ViewCornerIcon,
  oblique: ViewObliqueIcon,
} satisfies Record<PlaneCameraPreset, LucideIcon>;

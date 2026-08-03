import type {
  VolumeCameraMode,
  VolumeColorMode,
  VolumeNeighborhoodId,
  VolumeVoxelAgeSizingMode,
  VolumeWorldShape,
} from '../state/volume/volumeTypes';
import type { VolumeRule } from '../simulation/volume/rules/volumeRule';
import {
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_MONO_COLOR,
} from './visualPresets';

export const DEFAULT_VOLUME_RESOLUTION = 48;
export const MIN_VOLUME_RESOLUTION = 32;
export const MAX_VOLUME_RESOLUTION = 128;
export const VOLUME_RESOLUTION_WARNING_THRESHOLD = 80;
export const DEFAULT_VOLUME_CAMERA_MODE: VolumeCameraMode = 'orbit';
export const DEFAULT_VOLUME_FLY_CAMERA_SPEED = 1.2;
export const MIN_VOLUME_FLY_CAMERA_SPEED = 0.1;
export const MAX_VOLUME_FLY_CAMERA_SPEED = 4;
export const DEFAULT_VOLUME_FLY_CAMERA_ACCELERATION = 3;
export const MIN_VOLUME_FLY_CAMERA_ACCELERATION = 0.25;
export const MAX_VOLUME_FLY_CAMERA_ACCELERATION = 8;
export const DEFAULT_VOLUME_FLY_CAMERA_BRAKING = 4;
export const MIN_VOLUME_FLY_CAMERA_BRAKING = 0.1;
export const MAX_VOLUME_FLY_CAMERA_BRAKING = 8;
export const DEFAULT_VOLUME_BACKGROUND_COLOR = DEFAULT_BACKGROUND_COLOR;
export const DEFAULT_VOLUME_LIVE_COLOR = DEFAULT_MONO_COLOR;
export const DEFAULT_VOLUME_COLOR_MODE: VolumeColorMode = 'mono';
export const DEFAULT_VOLUME_NEIGHBORHOOD: VolumeNeighborhoodId = 'moore-26';
export const DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT = 0.7;
export const DEFAULT_VOLUME_VOXEL_AGE_SIZING_MODE:
  VolumeVoxelAgeSizingMode = 'constant';
export const DEFAULT_VOLUME_VOXEL_FILL = 1;
export const DEFAULT_VOLUME_VOXEL_MIN_FILL = 0.1;
export const DEFAULT_VOLUME_WORLD_SHAPE: VolumeWorldShape = 'cube';
export const MIN_VOLUME_VOXEL_FILL = 0.1;
export const MAX_VOLUME_VOXEL_FILL = 1;
export const DEFAULT_VOLUME_SPEED = 30;
export const MIN_VOLUME_SPEED = 1;
export const MAX_VOLUME_SPEED = 60;

export const VOLUME_NEIGHBORHOOD_OPTIONS: readonly {
  label: string;
  maxNeighborCount: number;
  notationLabel: string;
  value: VolumeNeighborhoodId;
}[] = [
  {
    label: 'Von Neumann 6',
    maxNeighborCount: 6,
    notationLabel: 'VN6',
    value: 'von-neumann-6',
  },
  {
    label: 'Moore 26',
    maxNeighborCount: 26,
    notationLabel: 'M26',
    value: 'moore-26',
  },
];

export const VOLUME_VOXEL_AGE_SIZING_OPTIONS: readonly {
  label: string;
  value: VolumeVoxelAgeSizingMode;
}[] = [
  { label: 'Fixed', value: 'constant' },
  { label: 'Grow', value: 'grow' },
  { label: 'Shrink', value: 'shrink' },
  { label: 'Pulse', value: 'pulse' },
];

export const VOLUME_WORLD_SHAPE_OPTIONS: readonly {
  label: string;
  value: VolumeWorldShape;
}[] = [
  { label: 'Cube', value: 'cube' },
  { label: 'Sphere', value: 'sphere' },
];

export const DEFAULT_VOLUME_RULES: Record<
  VolumeNeighborhoodId,
  VolumeRule
> = {
  'von-neumann-6': {
    birth: [2],
    stateCount: 2,
    survival: [2, 3],
  },
  'moore-26': {
    birth: [6],
    stateCount: 2,
    survival: [5, 6, 7],
  },
};

export function getVolumeMaxNeighborCount(
  neighborhoodId: VolumeNeighborhoodId,
) {
  return getVolumeNeighborhood(neighborhoodId).maxNeighborCount;
}

export function getVolumeNeighborhood(
  neighborhoodId: VolumeNeighborhoodId,
) {
  return VOLUME_NEIGHBORHOOD_OPTIONS.find(
    (neighborhood) => neighborhood.value === neighborhoodId,
  ) ?? VOLUME_NEIGHBORHOOD_OPTIONS.find(
    (neighborhood) => neighborhood.value === DEFAULT_VOLUME_NEIGHBORHOOD,
  ) ?? VOLUME_NEIGHBORHOOD_OPTIONS[0];
}

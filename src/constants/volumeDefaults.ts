import type {
  VolumeColorMode,
  VolumeNeighborhoodId,
  VolumeVoxelAgeSizingMode,
  VolumeWorldShape,
} from '../state/volume/volumeTypes';
import type { VolumeRule } from '../simulation/volume/rules/volumeRule';
import type { AgeGradientStop } from './visualPresets';

export const DEFAULT_VOLUME_RESOLUTION = 48;
export const MIN_VOLUME_RESOLUTION = 32;
export const MAX_VOLUME_RESOLUTION = 64;
export const DEFAULT_VOLUME_BACKGROUND_COLOR = '#06070a';
export const DEFAULT_VOLUME_LIVE_COLOR = '#f4fbff';
export const DEFAULT_VOLUME_COLOR_MODE: VolumeColorMode = 'age';
export const DEFAULT_VOLUME_NEIGHBORHOOD: VolumeNeighborhoodId = 'moore-26';
export const DEFAULT_VOLUME_AGE_LENGTH = 72;
export const DEFAULT_VOLUME_AGE_LOOP = false;
export const DEFAULT_VOLUME_AGE_GRADIENT_STOPS: AgeGradientStop[] = [
  { color: '#252c3a', position: 0 },
  { color: '#40566b', position: 30 },
  { color: '#7ca6b8', position: 64 },
  { color: '#f4fbff', position: 88 },
  { color: '#ffffff', position: 100 },
];
export const DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT = 0.7;
export const DEFAULT_VOLUME_VOXEL_AGE_SIZING_MODE:
  VolumeVoxelAgeSizingMode = 'constant';
export const DEFAULT_VOLUME_VOXEL_FILL = 1;
export const DEFAULT_VOLUME_VOXEL_MIN_FILL = 0.1;
export const DEFAULT_VOLUME_WORLD_SHAPE: VolumeWorldShape = 'cube';
export const MIN_VOLUME_VOXEL_FILL = 0.1;
export const MAX_VOLUME_VOXEL_FILL = 1;
export const DEFAULT_VOLUME_SPEED = 12;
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

export const VOLUME_COLOR_MODE_OPTIONS: readonly {
  label: string;
  value: VolumeColorMode;
}[] = [
  { label: 'Age gradient', value: 'age' },
  { label: 'Mono', value: 'mono' },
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

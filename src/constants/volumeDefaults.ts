import type {
  VolumeNeighborhoodId,
  VolumeWorldShape,
} from '../state/volume/volumeTypes';
import type { VolumeRule } from '../simulation/volume/rules/volumeRule';
import type { SceneShadowQuality } from './scene';
import { DEFAULT_MONO_COLOR } from './visualPresets';

export const DEFAULT_VOLUME_RESOLUTION = 64;
export const MIN_VOLUME_RESOLUTION = 32;
export const MAX_VOLUME_RESOLUTION = 128;
export const VOLUME_RESOLUTION_WARNING_THRESHOLD = 80;
export const DEFAULT_VOLUME_MONO_COLOR = DEFAULT_MONO_COLOR;
export const DEFAULT_VOLUME_NEIGHBORHOOD: VolumeNeighborhoodId = 'moore-26';
export const DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT = 0.7;
export const DEFAULT_VOLUME_WORLD_SHAPE: VolumeWorldShape = 'cube';
export const DEFAULT_VOLUME_BOUNDS_VISIBLE = false;
// Off compiles the voxel shaders without any shadow work and allocates no shadow map.
export const DEFAULT_VOLUME_SHADOW_QUALITY: SceneShadowQuality = 'off';
// Fixed world-space light shared by voxels, ground and shadows. Voxels keep this linear
// ambient share of their color facing away from it; the ground uses 2.5D's ground lighting.
export const VOLUME_LIGHT_DIRECTION = [0.55, 0.9, 0.4] as const;
export const VOLUME_AMBIENT_LIGHT = 0.28;
// Ground under the volume. Lift lowers it by this share of the volume's height.
export const DEFAULT_VOLUME_GROUND_ENABLED = false;
export const DEFAULT_VOLUME_GROUND_LIFT = 0;
export const MIN_VOLUME_GROUND_LIFT = 0;
export const MAX_VOLUME_GROUND_LIFT = 1;
// Clay replaces cell, ground and backdrop colors with SCENE_CLAY_COLOR, as in 2.5D.
export const DEFAULT_VOLUME_CLAY_ENABLED = false;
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

import type {
  VolumeColorMode,
  VolumeNeighborhoodId,
} from '../state/volume/volumeTypes';
import type { AgeGradientStop } from './visualPresets';

export const VOLUME_RESOLUTION_OPTIONS = [32, 48, 64] as const;

export const DEFAULT_VOLUME_RESOLUTION = 48;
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
export const DEFAULT_VOLUME_SPEED = 12;
export const MIN_VOLUME_SPEED = 1;
export const MAX_VOLUME_SPEED = 60;

export const VOLUME_NEIGHBORHOOD_OPTIONS: readonly {
  label: string;
  value: VolumeNeighborhoodId;
}[] = [
  { label: 'Moore 26', value: 'moore-26' },
  { label: 'Von Neumann 6', value: 'von-neumann-6' },
];

export const VOLUME_COLOR_MODE_OPTIONS: readonly {
  label: string;
  value: VolumeColorMode;
}[] = [
  { label: 'Age gradient', value: 'age' },
  { label: 'Mono', value: 'mono' },
];

export const DEFAULT_VOLUME_RULES: Record<
  VolumeNeighborhoodId,
  {
    birth: number[];
    survival: number[];
  }
> = {
  'von-neumann-6': {
    birth: [2],
    survival: [2, 3],
  },
  'moore-26': {
    birth: [6],
    survival: [5, 6, 7],
  },
};

export function getVolumeMaxNeighborCount(
  neighborhoodId: VolumeNeighborhoodId,
) {
  return neighborhoodId === 'von-neumann-6' ? 6 : 26;
}

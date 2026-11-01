import type { CellSizingLayerId, CellSizingMode, RefractoryCellSizingMode } from './cellSizing';
import { clamp } from '../utilities/numberUtils';

export type CellHeightProfile<TMode extends CellSizingMode = CellSizingMode> = {
  mode: TMode;
  minHeight: number;
  maxHeight: number;
};

export type SurfaceHeightSettings = {
  living: CellHeightProfile;
  refractory: CellHeightProfile<RefractoryCellSizingMode>;
  trails: CellHeightProfile;
};

export type SurfaceType = 'columns' | 'smooth';
export type PlanetSurfaceType = 'plain' | 'smooth';
export const DEFAULT_PLANET_SURFACE_TYPE: PlanetSurfaceType = 'plain';
export const PLANET_SURFACE_OPTIONS = [
  { value: 'plain', label: 'Plain' },
  { value: 'smooth', label: 'Landscape' },
] as const;
export type SurfaceColorMode = 'cells' | 'auto-blend' | 'blended';

export const SURFACE_COLOR_OPTIONS = [
  { value: 'cells', label: 'Unblended' },
  { value: 'auto-blend', label: 'Auto blend' },
  { value: 'blended', label: 'Custom blend' },
] as const;
export const DEFAULT_SURFACE_COLOR_MODE: SurfaceColorMode = 'auto-blend';
export const SURFACE_GROUND_COLOR_BLEND_HEIGHT = 0.5;

export const SURFACE_OPTIONS = [
  { value: 'columns', label: 'Cityscape' },
  { value: 'smooth', label: 'Landscape' },
] as const;
export const DEFAULT_SURFACE_TYPE: SurfaceType = 'columns';
export const DEFAULT_SURFACE_SMOOTHNESS = 1.5;
export const DEFAULT_SURFACE_COLOR_SMOOTHNESS = 0.5;
export const MIN_SURFACE_SMOOTHNESS = 0;
export const MAX_SURFACE_SMOOTHNESS = 4;
export const SURFACE_SMOOTHNESS_STEP = 0.25;
export const MAX_SMOOTH_SURFACE_SEGMENTS = 512;

export const MIN_CELL_HEIGHT = 0;
export const MAX_CELL_HEIGHT = 32;

export const DEFAULT_SURFACE_HEIGHTS: SurfaceHeightSettings = {
  living: { mode: 'grow', minHeight: 0.5, maxHeight: 8 },
  refractory: { mode: 'shrink', minHeight: 0.25, maxHeight: 4 },
  trails: { mode: 'shrink', minHeight: 0, maxHeight: 6 },
};

export function cloneSurfaceHeights(settings: SurfaceHeightSettings): SurfaceHeightSettings {
  return {
    living: { ...settings.living },
    refractory: { ...settings.refractory },
    trails: { ...settings.trails },
  };
}

export function setCellHeightProfile(
  settings: SurfaceHeightSettings,
  layer: CellSizingLayerId,
  profile: CellHeightProfile,
): SurfaceHeightSettings {
  if (
    (layer === 'refractory' && profile.mode === 'pulse')
    || !Number.isFinite(profile.minHeight)
    || !Number.isFinite(profile.maxHeight)
  ) {
    return settings;
  }

  const maxHeight = clamp(profile.maxHeight, MIN_CELL_HEIGHT, MAX_CELL_HEIGHT);

  return {
    ...settings,
    [layer]: {
      mode: profile.mode,
      minHeight: clamp(profile.minHeight, MIN_CELL_HEIGHT, maxHeight),
      maxHeight,
    },
  };
}

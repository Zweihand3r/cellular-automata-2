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
  living: { mode: 'grow', minHeight: 0.5, maxHeight: 6 },
  refractory: { mode: 'shrink', minHeight: 0.25, maxHeight: 3 },
  trails: { mode: 'shrink', minHeight: 0, maxHeight: 2 },
};

export function cloneSurfaceHeights(settings: SurfaceHeightSettings): SurfaceHeightSettings {
  return {
    living: { ...settings.living },
    refractory: { ...settings.refractory },
    trails: { ...settings.trails },
  };
}

export function setCellHeightMode(
  settings: SurfaceHeightSettings,
  layer: CellSizingLayerId,
  mode: CellSizingMode,
): SurfaceHeightSettings {
  if (layer === 'refractory' && mode === 'pulse') return settings;
  return { ...settings, [layer]: { ...settings[layer], mode } };
}

export function setCellHeightRange(
  settings: SurfaceHeightSettings,
  layer: CellSizingLayerId,
  bound: 'minHeight' | 'maxHeight',
  value: number,
): SurfaceHeightSettings {
  if (!Number.isFinite(value)) return settings;
  const profile = settings[layer];
  const height = clamp(value, MIN_CELL_HEIGHT, MAX_CELL_HEIGHT);
  return {
    ...settings,
    [layer]: bound === 'minHeight'
      ? { ...profile, minHeight: Math.min(height, profile.maxHeight) }
      : { ...profile, minHeight: Math.min(profile.minHeight, height), maxHeight: height },
  };
}

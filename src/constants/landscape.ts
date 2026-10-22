import type { CellSizingLayerId, CellSizingMode, RefractoryCellSizingMode } from './cellSizing';
import { clamp } from '../utilities/numberUtils';

export type LandscapeCameraProjection = 'perspective' | 'orthographic';

export const DEFAULT_LANDSCAPE_CAMERA_PROJECTION: LandscapeCameraProjection = 'perspective';
export const LANDSCAPE_CAMERA_PROJECTION_OPTIONS = [
  { value: 'perspective', label: 'Perspective' },
  { value: 'orthographic', label: 'Orthographic' },
] as const;

export type CellHeightProfile<TMode extends CellSizingMode = CellSizingMode> = {
  mode: TMode;
  minHeight: number;
  maxHeight: number;
};

export type LandscapeSettings = {
  living: CellHeightProfile;
  refractory: CellHeightProfile<RefractoryCellSizingMode>;
  trails: CellHeightProfile;
};

export const MIN_CELL_HEIGHT = 0;
export const MAX_CELL_HEIGHT = 32;

export const DEFAULT_LANDSCAPE: LandscapeSettings = {
  living: { mode: 'grow', minHeight: 0.5, maxHeight: 6 },
  refractory: { mode: 'shrink', minHeight: 0.25, maxHeight: 3 },
  trails: { mode: 'shrink', minHeight: 0, maxHeight: 2 },
};

export function cloneLandscapeSettings(settings: LandscapeSettings): LandscapeSettings {
  return {
    living: { ...settings.living },
    refractory: { ...settings.refractory },
    trails: { ...settings.trails },
  };
}

export function setCellHeightMode(
  settings: LandscapeSettings,
  layer: CellSizingLayerId,
  mode: CellSizingMode,
): LandscapeSettings {
  if (layer === 'refractory' && mode === 'pulse') return settings;
  return { ...settings, [layer]: { ...settings[layer], mode } };
}

export function setCellHeightRange(
  settings: LandscapeSettings,
  layer: CellSizingLayerId,
  bound: 'minHeight' | 'maxHeight',
  value: number,
): LandscapeSettings {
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

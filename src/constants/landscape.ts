import type { CellSizingLayerId, CellSizingMode, RefractoryCellSizingMode } from './cellSizing';
import { clamp } from '../utilities/numberUtils';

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

export type LandscapeGroundMode = 'off' | 'platform' | 'endless';
export type LandscapeShadowQuality = 'off' | 'low' | 'medium' | 'high';

export const LANDSCAPE_GROUND_OPTIONS = [
  { value: 'off', label: 'Off' },
  { value: 'platform', label: 'Platform' },
  { value: 'endless', label: 'Endless' },
] as const;
export const DEFAULT_LANDSCAPE_GROUND_MODE: LandscapeGroundMode = 'platform';
export const LANDSCAPE_SHADOW_OPTIONS = [
  { value: 'off', label: 'Off' },
  { value: 'low', label: 'Low (1024)' },
  { value: 'medium', label: 'Medium (2048)' },
  { value: 'high', label: 'High (4096)' },
] as const;
export const LANDSCAPE_SHADOW_MAP_SIZES = {
  low: 1024,
  medium: 2048,
  high: 4096,
} as const satisfies Record<Exclude<LandscapeShadowQuality, 'off'>, number>;
export const DEFAULT_LANDSCAPE_SHADOW_QUALITY: LandscapeShadowQuality = 'medium';
export const DEFAULT_LANDSCAPE_CLAY_ENABLED = false;
export const LANDSCAPE_CLAY_COLOR = '#f0eee8';

export const MIN_CELL_HEIGHT = 0;
export const MAX_CELL_HEIGHT = 32;
export const DEFAULT_LANDSCAPE_PLATFORM_THICKNESS = 6;
export const MIN_LANDSCAPE_PLATFORM_THICKNESS = 0.25;
export const MAX_LANDSCAPE_PLATFORM_THICKNESS = 32;
export const DEFAULT_LANDSCAPE_PLATFORM_PADDING = 0;
export const MIN_LANDSCAPE_PLATFORM_PADDING = 0;
export const MAX_LANDSCAPE_PLATFORM_PADDING = 32;
export const LANDSCAPE_PLATFORM_STEP = 0.25;
export const LANDSCAPE_FOG_START_RATIO = 0.5;
export const LANDSCAPE_FOG_END_RATIO = 0.9;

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

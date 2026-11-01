import { SURFACE_COLOR_OPTIONS, type SurfaceColorMode } from './surface';

export type SceneForm = 'plane' | 'planet';
export const DEFAULT_SCENE_FORM: SceneForm = 'plane';
export const SCENE_FORM_OPTIONS = [
  { value: 'plane', label: 'Plane' },
  { value: 'planet', label: 'Planet' },
] as const;

export const PLANET_ATMOSPHERE_COORDINATE_SIZE = 3.1;
export const PLANET_ATMOSPHERE_OUTER_RADIUS = 0.59;
export const PLANET_ATMOSPHERE_QUAD_SIZE =
  2 * PLANET_ATMOSPHERE_COORDINATE_SIZE * (PLANET_ATMOSPHERE_OUTER_RADIUS + 0.01);
export const PLANET_BLACK_BACKGROUND_COLOR = 0x06070a;

export type SceneGroundMode = 'off' | 'platform' | 'endless';
export type SceneShadowQuality = 'off' | 'low' | 'medium' | 'high';
export type SceneColorMode = SurfaceColorMode | 'clay';

export const SCENE_COLOR_OPTIONS = [
  ...SURFACE_COLOR_OPTIONS,
  { value: 'clay', label: 'Clay' },
] as const;
export const CITYSCAPE_COLOR_OPTIONS = SCENE_COLOR_OPTIONS.filter(
  (option) => option.value === 'cells' || option.value === 'clay',
);

export const SCENE_GROUND_OPTIONS = [
  { value: 'off', label: 'Off' },
  { value: 'platform', label: 'Platform' },
  { value: 'endless', label: 'Endless' },
] as const;
export const DEFAULT_SCENE_GROUND_MODE: SceneGroundMode = 'platform';

export const SCENE_SHADOW_OPTIONS = [
  { value: 'off', label: 'Off' },
  { value: 'low', label: 'Low (1024)' },
  { value: 'medium', label: 'Medium (2048)' },
  { value: 'high', label: 'High (4096)' },
] as const;
export const SCENE_SHADOW_MAP_SIZES = {
  low: 1024,
  medium: 2048,
  high: 4096,
} as const satisfies Record<Exclude<SceneShadowQuality, 'off'>, number>;
export const DEFAULT_SCENE_SHADOW_QUALITY: SceneShadowQuality = 'medium';

export const DEFAULT_SCENE_CLAY_ENABLED = false;
export const SCENE_CLAY_COLOR = '#f0eee8';

export const DEFAULT_SCENE_PLATFORM_THICKNESS = 6;
export const MIN_SCENE_PLATFORM_THICKNESS = 0.25;
export const MAX_SCENE_PLATFORM_THICKNESS = 32;
export const DEFAULT_SCENE_PLATFORM_PADDING = 0;
export const MIN_SCENE_PLATFORM_PADDING = 0;
export const MAX_SCENE_PLATFORM_PADDING = 32;
export const SCENE_PLATFORM_STEP = 0.25;
export const SCENE_FOG_START_RATIO = 0.5;
export const SCENE_FOG_END_RATIO = 0.9;
export const SCENE_LIGHT_DIRECTION = [-0.45, 0.85, 0.6] as const;

export type SceneForm = 'plane' | 'planet';
export const DEFAULT_SCENE_FORM: SceneForm = 'plane';
export const SCENE_FORM_OPTIONS = [
  { value: 'plane', label: 'Plane' },
  { value: 'planet', label: 'Planet' },
] as const;

export const DEFAULT_SCENE_BLACK_BACKGROUND = false;
export const SCENE_BLACK_BACKGROUND_COLOR = '#06070a';

export type SceneGroundMode = 'off' | 'platform' | 'endless';
export type SceneShadowQuality = 'off' | 'low' | 'medium' | 'high';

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

// Raised surfaces keep this share of their color on the side facing away from the sun.
export const SCENE_DAY_AMBIENT = 0.48;
// Night darkens, greys and cools surfaces where the sun is low or set; 0 keeps the day look.
export const DEFAULT_SCENE_NIGHT_AMOUNT = 0;
export const MIN_SCENE_NIGHT_AMOUNT = 0;
export const MAX_SCENE_NIGHT_AMOUNT = 1;
export const SCENE_NIGHT_AMBIENT = 0.1;
export const SCENE_NIGHT_DESATURATION = 0.9;
export const SCENE_NIGHT_TINT_STRENGTH = 0.5;
export const SCENE_MOONLIGHT_COLOR = [0.55, 0.68, 1] as const;

// Planet atmosphere shells, in base-sphere radii. Opacity follows optical depth through
// an exponentially thinning shell; the shell ends where density becomes negligible.
export type PlanetAtmosphereShape = { scaleHeight: number; density: number };
export const PLANET_ATMOSPHERE_SHAPES = {
  rim: { scaleHeight: 0.2, density: 2.45 },
  haze: { scaleHeight: 0.24, density: 3.2 },
  bulb: { scaleHeight: 0.3, density: 5 },
} as const satisfies Record<'rim' | 'haze' | 'bulb', PlanetAtmosphereShape>;
export const PLANET_ATMOSPHERE_SCALE_HEIGHTS = 4;
export const PLANET_ATMOSPHERE_MAX_OPACITY = 0.78;

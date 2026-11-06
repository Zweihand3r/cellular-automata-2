import { clamp } from '../utilities/numberUtils';

export type CameraNavigationMode = 'orbit' | 'fly';
export type CameraProjection = 'perspective' | 'orthographic';
export const PLANE_CAMERA_VIEWS = [
  { value: 'overhead', label: 'Overhead', elevation: 90, azimuth: 0, distanceScale: 1 },
  { value: 'aerial', label: 'Aerial', elevation: 60, azimuth: 0, distanceScale: 1 },
  { value: 'corner', label: 'Corner', elevation: 35, azimuth: 45, distanceScale: 0.8 },
  { value: 'oblique', label: 'Oblique', elevation: 25, azimuth: 0, distanceScale: 0.65 },
] as const;
export type PlaneCameraPreset = typeof PLANE_CAMERA_VIEWS[number]['value'];
export type SceneCameraView = PlaneCameraPreset | 'reset';
export type SceneCameraCommand = { id: number; view: SceneCameraView };

export const DEFAULT_PLANE_CAMERA_VIEW: PlaneCameraPreset = 'overhead';
export const DEFAULT_VOLUME_CAMERA_POSITION = [3.1, 2.35, 3.1] as const;
// Planet diameter as a fraction of the shorter viewport edge; larger values zoom in.
export const DEFAULT_PLANET_CAMERA_FILL = 0.75;
/** Duration of the eased move for view presets and Reset in Normal navigation. */
export const CAMERA_TRANSITION_SECONDS = 0.5;
export type FlyCameraSettings = {
  speed: number;
  acceleration: number;
  braking: number;
};
export type CameraNavigationSettings = FlyCameraSettings & {
  mode: CameraNavigationMode;
};

export const DEFAULT_CAMERA_PROJECTION: CameraProjection = 'perspective';
export const CAMERA_PROJECTION_OPTIONS = [
  { value: 'perspective', label: 'Perspective' },
  { value: 'orthographic', label: 'Orthographic' },
] as const;

export const CAMERA_NAVIGATION_OPTIONS = [
  { value: 'orbit', label: 'Normal' },
  { value: 'fly', label: 'Fly' },
] as const;

export const MIN_FLY_CAMERA_SPEED = 0.1;
export const MAX_FLY_CAMERA_SPEED = 4;
export const MIN_FLY_CAMERA_ACCELERATION = 0.25;
export const MAX_FLY_CAMERA_ACCELERATION = 8;
export const MIN_FLY_CAMERA_BRAKING = 0.1;
export const MAX_FLY_CAMERA_BRAKING = 8;
export const DEFAULT_CAMERA_NAVIGATION: CameraNavigationSettings = {
  mode: 'orbit',
  speed: 1.2,
  acceleration: 3,
  braking: 4,
};

export function setFlyCameraValue(
  settings: CameraNavigationSettings,
  key: keyof FlyCameraSettings,
  value: number,
): CameraNavigationSettings {
  if (!Number.isFinite(value)) return settings;
  const bounds = {
    speed: [MIN_FLY_CAMERA_SPEED, MAX_FLY_CAMERA_SPEED],
    acceleration: [MIN_FLY_CAMERA_ACCELERATION, MAX_FLY_CAMERA_ACCELERATION],
    braking: [MIN_FLY_CAMERA_BRAKING, MAX_FLY_CAMERA_BRAKING],
  };
  const [minimum, maximum] = bounds[key];
  return { ...settings, [key]: clamp(value, minimum, maximum) };
}

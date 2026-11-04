import {
  DEFAULT_PLANET_ATMOSPHERE_MODE,
  DEFAULT_PLANET_PLAIN,
  DEFAULT_PLANET_BLACK_BACKGROUND,
  DEFAULT_PLANET_SPIN_RPM,
  MAX_PLANET_SPIN_RPM,
  MIN_PLANET_SPIN_RPM,
} from '../../constants/defaults';
import { DEFAULT_DISPLAY_MODE } from '../../constants/displayModes';
import {
  DEFAULT_CAMERA_PROJECTION,
  DEFAULT_CAMERA_NAVIGATION,
  setFlyCameraValue,
} from '../../constants/camera';
import {
  cloneSurfaceHeights,
  DEFAULT_SURFACE_HEIGHTS,
  DEFAULT_SURFACE_TYPE,
  DEFAULT_SURFACE_COLOR_MODE,
  DEFAULT_SURFACE_SMOOTHNESS,
  DEFAULT_SURFACE_COLOR_SMOOTHNESS,
  MIN_SURFACE_SMOOTHNESS,
  MAX_SURFACE_SMOOTHNESS,
  setCellHeightProfile,
} from '../../constants/surface';
import {
  DEFAULT_SCENE_FORM,
  DEFAULT_SCENE_GROUND_MODE,
  DEFAULT_SCENE_PLATFORM_THICKNESS,
  DEFAULT_SCENE_PLATFORM_PADDING,
  MIN_SCENE_PLATFORM_THICKNESS,
  MAX_SCENE_PLATFORM_THICKNESS,
  MIN_SCENE_PLATFORM_PADDING,
  MAX_SCENE_PLATFORM_PADDING,
  DEFAULT_SCENE_SHADOW_QUALITY,
  DEFAULT_SCENE_CLAY_ENABLED,
} from '../../constants/scene';
import {
  PLANET_ATMOSPHERE_OPTIONS,
} from '../../constants/options';
import type { PlanetAtmosphereMode } from '../../simulation/engine/engineTypes';
import { clamp } from '../../utilities/numberUtils';
import type {
  DisplaySlice,
  InstrumentSliceCreator,
} from './instrumentTypes';

export const createDisplaySlice: InstrumentSliceCreator<DisplaySlice> = (
  set,
  get,
) => ({
  cameraNavigation: { ...DEFAULT_CAMERA_NAVIGATION },
  setCameraMode: (mode) => {
    set((state) => ({ cameraNavigation: { ...state.cameraNavigation, mode } }));
  },
  setFlyCameraSpeed: (value) => {
    set((state) => ({
      cameraNavigation: setFlyCameraValue(state.cameraNavigation, 'speed', value),
    }));
  },
  setFlyCameraAcceleration: (value) => {
    set((state) => ({
      cameraNavigation: setFlyCameraValue(state.cameraNavigation, 'acceleration', value),
    }));
  },
  setFlyCameraBraking: (value) => {
    set((state) => ({
      cameraNavigation: setFlyCameraValue(state.cameraNavigation, 'braking', value),
    }));
  },
  displayMode: DEFAULT_DISPLAY_MODE,
  sceneForm: DEFAULT_SCENE_FORM,
  surfaceHeights: cloneSurfaceHeights(DEFAULT_SURFACE_HEIGHTS),
  surfaceType: DEFAULT_SURFACE_TYPE,
  planetPlain: DEFAULT_PLANET_PLAIN,
  surfaceColorMode: DEFAULT_SURFACE_COLOR_MODE,
  surfaceSmoothness: DEFAULT_SURFACE_SMOOTHNESS,
  surfaceColorSmoothness: DEFAULT_SURFACE_COLOR_SMOOTHNESS,
  sceneGroundMode: DEFAULT_SCENE_GROUND_MODE,
  scenePlatformThickness: DEFAULT_SCENE_PLATFORM_THICKNESS,
  scenePlatformPadding: DEFAULT_SCENE_PLATFORM_PADDING,
  sceneShadowQuality: DEFAULT_SCENE_SHADOW_QUALITY,
  sceneClayEnabled: DEFAULT_SCENE_CLAY_ENABLED,
  sceneCameraProjection: DEFAULT_CAMERA_PROJECTION,
  sceneCameraCommand: { id: 0, view: 'reset' },
  planetAtmosphereMode: DEFAULT_PLANET_ATMOSPHERE_MODE,
  planetBlackBackground: DEFAULT_PLANET_BLACK_BACKGROUND,
  planetSpinRpm: DEFAULT_PLANET_SPIN_RPM,
  setDisplayMode: (displayMode) => {
    set({ displayMode });
  },
  setSceneForm: (sceneForm) => {
    set({ sceneForm });
  },
  setSceneCameraProjection: (sceneCameraProjection) => {
    set({ sceneCameraProjection });
  },
  setSceneGroundMode: (sceneGroundMode) => {
    set({ sceneGroundMode });
  },
  setSurfaceType: (surfaceType) => {
    set({ surfaceType });
  },
  setPlanetPlain: (planetPlain) => {
    set({ planetPlain });
  },
  setSceneClayEnabled: (sceneClayEnabled) => {
    set({ sceneClayEnabled });
  },
  setSceneColorMode: (colorMode) => {
    set((state) => ({
      sceneClayEnabled: false,
      ...(state.surfaceType === 'smooth'
        ? { surfaceColorMode: colorMode } : {}),
    }));
  },
  setSurfaceSmoothness: (smoothness) => {
    if (!Number.isFinite(smoothness)) return;
    set({ surfaceSmoothness: clamp(smoothness, MIN_SURFACE_SMOOTHNESS, MAX_SURFACE_SMOOTHNESS) });
  },
  setSurfaceColorSmoothness: (smoothness) => {
    if (!Number.isFinite(smoothness)) return;
    set({ surfaceColorSmoothness: clamp(smoothness, MIN_SURFACE_SMOOTHNESS, MAX_SURFACE_SMOOTHNESS) });
  },
  setScenePlatformThickness: (thickness) => {
    if (!Number.isFinite(thickness)) return;
    set({
      scenePlatformThickness: clamp(
        thickness, MIN_SCENE_PLATFORM_THICKNESS, MAX_SCENE_PLATFORM_THICKNESS,
      ),
    });
  },
  setScenePlatformPadding: (padding) => {
    if (!Number.isFinite(padding)) return;
    set({
      scenePlatformPadding: clamp(
        padding, MIN_SCENE_PLATFORM_PADDING, MAX_SCENE_PLATFORM_PADDING,
      ),
    });
  },
  setSceneShadowQuality: (sceneShadowQuality) => {
    set({ sceneShadowQuality });
  },
  setSurfaceHeightProfile: (layer, profile) => {
    set((state) => ({ surfaceHeights: setCellHeightProfile(state.surfaceHeights, layer, profile) }));
  },
  resetSceneCamera: () => {
    get().applySceneCameraView('reset');
  },
  applySceneCameraView: (view) => {
    set((state) => ({ sceneCameraCommand: { id: state.sceneCameraCommand.id + 1, view } }));
  },
  setPlanetAtmosphereMode: (planetAtmosphereMode) => {
    set({ planetAtmosphereMode: clampPlanetAtmosphereMode(planetAtmosphereMode) });
  },
  setPlanetBlackBackground: (planetBlackBackground) => {
    set({ planetBlackBackground });
  },
  setPlanetSpinRpm: (planetSpinRpm) => {
    set({ planetSpinRpm: clampPlanetSpinRpm(planetSpinRpm) });
  },
});

function clampPlanetAtmosphereMode(mode: PlanetAtmosphereMode) {
  return PLANET_ATMOSPHERE_OPTIONS.includes(mode)
    ? mode
    : DEFAULT_PLANET_ATMOSPHERE_MODE;
}

function clampPlanetSpinRpm(spinRpm: number) {
  return Number.isFinite(spinRpm)
    ? clamp(spinRpm, MIN_PLANET_SPIN_RPM, MAX_PLANET_SPIN_RPM)
    : DEFAULT_PLANET_SPIN_RPM;
}

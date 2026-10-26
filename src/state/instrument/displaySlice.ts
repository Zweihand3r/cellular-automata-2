import {
  DEFAULT_PLANET_ATMOSPHERE_MODE,
  DEFAULT_PLANET_MAP_WIDTH,
  DEFAULT_PLANET_PROJECTION,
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
  setCellHeightMode,
  setCellHeightRange,
} from '../../constants/surface';
import {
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
  PLANET_DETAIL_OPTIONS,
} from '../../constants/options';
import type { PlanetAtmosphereMode } from '../../simulation/engine/engineTypes';
import { clamp } from '../../utilities/numberUtils';
import type {
  DisplaySlice,
  InstrumentSliceCreator,
} from './instrumentTypes';

export const createDisplaySlice: InstrumentSliceCreator<DisplaySlice> = (
  set,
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
  surfaceHeights: cloneSurfaceHeights(DEFAULT_SURFACE_HEIGHTS),
  surfaceType: DEFAULT_SURFACE_TYPE,
  surfaceColorMode: DEFAULT_SURFACE_COLOR_MODE,
  surfaceSmoothness: DEFAULT_SURFACE_SMOOTHNESS,
  surfaceColorSmoothness: DEFAULT_SURFACE_COLOR_SMOOTHNESS,
  sceneGroundMode: DEFAULT_SCENE_GROUND_MODE,
  scenePlatformThickness: DEFAULT_SCENE_PLATFORM_THICKNESS,
  scenePlatformPadding: DEFAULT_SCENE_PLATFORM_PADDING,
  sceneShadowQuality: DEFAULT_SCENE_SHADOW_QUALITY,
  sceneClayEnabled: DEFAULT_SCENE_CLAY_ENABLED,
  sceneCameraProjection: DEFAULT_CAMERA_PROJECTION,
  sceneCameraResetToken: 0,
  planetAtmosphereMode: DEFAULT_PLANET_ATMOSPHERE_MODE,
  planetMapWidth: DEFAULT_PLANET_MAP_WIDTH,
  planetProjection: DEFAULT_PLANET_PROJECTION,
  planetSpinRpm: DEFAULT_PLANET_SPIN_RPM,
  setDisplayMode: (displayMode) => {
    set({ displayMode });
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
  setSceneColorMode: (colorMode) => {
    if (colorMode === 'clay') {
      set({ sceneClayEnabled: true });
      return;
    }
    set((state) => ({
      sceneClayEnabled: false,
      ...(state.surfaceType === 'smooth' ? { surfaceColorMode: colorMode } : {}),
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
  setSurfaceHeightMode: (layer, mode) => {
    set((state) => ({ surfaceHeights: setCellHeightMode(state.surfaceHeights, layer, mode) }));
  },
  setSurfaceMinHeight: (layer, height) => {
    set((state) => ({ surfaceHeights: setCellHeightRange(state.surfaceHeights, layer, 'minHeight', height) }));
  },
  setSurfaceMaxHeight: (layer, height) => {
    set((state) => ({ surfaceHeights: setCellHeightRange(state.surfaceHeights, layer, 'maxHeight', height) }));
  },
  resetSceneCamera: () => {
    set((state) => ({ sceneCameraResetToken: state.sceneCameraResetToken + 1 }));
  },
  setPlanetAtmosphereMode: (planetAtmosphereMode) => {
    set({ planetAtmosphereMode: clampPlanetAtmosphereMode(planetAtmosphereMode) });
  },
  setPlanetMapWidth: (planetMapWidth) => {
    set({ planetMapWidth: clampPlanetMapWidth(planetMapWidth) });
  },
  setPlanetProjection: (planetProjection) => {
    set({ planetProjection });
  },
  setPlanetSpinRpm: (planetSpinRpm) => {
    set({ planetSpinRpm: clampPlanetSpinRpm(planetSpinRpm) });
  },
});

function clampPlanetMapWidth(mapWidth: number) {
  if (!Number.isFinite(mapWidth)) {
    return DEFAULT_PLANET_MAP_WIDTH;
  }

  return PLANET_DETAIL_OPTIONS.reduce((closestOption, option) =>
    Math.abs(option - mapWidth) < Math.abs(closestOption - mapWidth)
      ? option
      : closestOption,
  );
}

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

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
  cloneLandscapeSettings,
  DEFAULT_LANDSCAPE,
  DEFAULT_LANDSCAPE_CAMERA_PROJECTION,
  setCellHeightMode,
  setCellHeightRange,
} from '../../constants/landscape';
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
  displayMode: DEFAULT_DISPLAY_MODE,
  landscape: cloneLandscapeSettings(DEFAULT_LANDSCAPE),
  landscapeCameraProjection: DEFAULT_LANDSCAPE_CAMERA_PROJECTION,
  landscapeCameraResetToken: 0,
  planetAtmosphereMode: DEFAULT_PLANET_ATMOSPHERE_MODE,
  planetMapWidth: DEFAULT_PLANET_MAP_WIDTH,
  planetProjection: DEFAULT_PLANET_PROJECTION,
  planetSpinRpm: DEFAULT_PLANET_SPIN_RPM,
  setDisplayMode: (displayMode) => {
    set({ displayMode });
  },
  setLandscapeCameraProjection: (landscapeCameraProjection) => {
    set({ landscapeCameraProjection });
  },
  setLandscapeHeightMode: (layer, mode) => {
    set((state) => ({ landscape: setCellHeightMode(state.landscape, layer, mode) }));
  },
  setLandscapeMinHeight: (layer, height) => {
    set((state) => ({ landscape: setCellHeightRange(state.landscape, layer, 'minHeight', height) }));
  },
  setLandscapeMaxHeight: (layer, height) => {
    set((state) => ({ landscape: setCellHeightRange(state.landscape, layer, 'maxHeight', height) }));
  },
  resetLandscapeCamera: () => {
    set((state) => ({ landscapeCameraResetToken: state.landscapeCameraResetToken + 1 }));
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

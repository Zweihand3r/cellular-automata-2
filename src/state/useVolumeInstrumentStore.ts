import { create } from 'zustand';
import {
  DEFAULT_VOLUME_COLOR_MODE,
  DEFAULT_VOLUME_BACKGROUND_COLOR,
  DEFAULT_VOLUME_NEIGHBORHOOD,
  DEFAULT_VOLUME_LIVE_COLOR,
  DEFAULT_VOLUME_RESOLUTION,
  DEFAULT_VOLUME_RULES,
  DEFAULT_VOLUME_SEED_DENSITY,
  DEFAULT_VOLUME_SEED_MODE,
  DEFAULT_VOLUME_SEED_RADIUS,
  DEFAULT_VOLUME_SPEED,
  getVolumeMaxNeighborCount,
  MAX_VOLUME_SEED_DENSITY,
  MAX_VOLUME_SEED_RADIUS,
  MAX_VOLUME_SPEED,
  MIN_VOLUME_SEED_DENSITY,
  MIN_VOLUME_SEED_RADIUS,
  MIN_VOLUME_SPEED,
  VOLUME_RESOLUTION_OPTIONS,
} from '../constants/volumeDefaults';
import { createSeedValue } from '../simulation/seeding/seedRandom';
import { clamp, clampInteger } from '../utilities/numberUtils';
import type {
  VolumeInstrumentStore,
  VolumeNeighborhoodId,
} from './volume/volumeTypes';

export const useVolumeInstrumentStore = create<VolumeInstrumentStore>((set) => ({
  autoRotate: false,
  backgroundColor: DEFAULT_VOLUME_BACKGROUND_COLOR,
  birth: [...DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD].birth],
  cameraResetToken: 0,
  clearToken: 0,
  colorMode: DEFAULT_VOLUME_COLOR_MODE,
  gridDimensions: createCubicDimensions(DEFAULT_VOLUME_RESOLUTION),
  isPlaying: false,
  liveColor: DEFAULT_VOLUME_LIVE_COLOR,
  neighborhoodId: DEFAULT_VOLUME_NEIGHBORHOOD,
  seedApplyToken: 0,
  seedDensity: DEFAULT_VOLUME_SEED_DENSITY,
  seedMode: DEFAULT_VOLUME_SEED_MODE,
  seedRadius: DEFAULT_VOLUME_SEED_RADIUS,
  seedValue: createSeedValue(),
  speed: DEFAULT_VOLUME_SPEED,
  stepToken: 0,
  survival: [...DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD].survival],
  wrapVolume: false,
  applySeed: () => {
    set((state) => ({ seedApplyToken: state.seedApplyToken + 1 }));
  },
  clearVolume: () => {
    set((state) => ({ clearToken: state.clearToken + 1 }));
  },
  reseedVolume: () => {
    set((state) => ({
      seedApplyToken: state.seedApplyToken + 1,
      seedValue: createSeedValue(),
    }));
  },
  resetCamera: () => {
    set((state) => ({
      cameraResetToken: state.cameraResetToken + 1,
    }));
  },
  setAutoRotate: (autoRotate) => {
    set({ autoRotate });
  },
  setBackgroundColor: (backgroundColor) => {
    set({ backgroundColor });
  },
  setColorMode: (colorMode) => {
    set({ colorMode });
  },
  setCubicResolution: (resolution) => {
    set({
      gridDimensions: createCubicDimensions(
        normalizeVolumeResolution(resolution),
      ),
    });
  },
  setLiveColor: (liveColor) => {
    set({ liveColor });
  },
  setNeighborhoodId: (neighborhoodId) => {
    set({
      neighborhoodId,
      birth: [...DEFAULT_VOLUME_RULES[neighborhoodId].birth],
      survival: [...DEFAULT_VOLUME_RULES[neighborhoodId].survival],
    });
  },
  setSeedDensity: (seedDensity) => {
    set({
      seedDensity: clamp(
        seedDensity,
        MIN_VOLUME_SEED_DENSITY,
        MAX_VOLUME_SEED_DENSITY,
      ),
    });
  },
  setSeedMode: (seedMode) => {
    set({ seedMode });
  },
  setSeedRadius: (seedRadius) => {
    set({
      seedRadius: clamp(
        seedRadius,
        MIN_VOLUME_SEED_RADIUS,
        MAX_VOLUME_SEED_RADIUS,
      ),
    });
  },
  setSpeed: (speed) => {
    set({
      speed: clampInteger(speed, MIN_VOLUME_SPEED, MAX_VOLUME_SPEED),
    });
  },
  setWrapVolume: (wrapVolume) => {
    set({ wrapVolume });
  },
  stepOnce: () => {
    set((state) => state.isPlaying
      ? state
      : { stepToken: state.stepToken + 1 });
  },
  toggleBirthCount: (count) => {
    set((state) => ({
      birth: toggleVolumeRuleCount(
        state.birth,
        count,
        state.neighborhoodId,
      ),
    }));
  },
  togglePlaying: () => {
    set((state) => ({ isPlaying: !state.isPlaying }));
  },
  toggleSurvivalCount: (count) => {
    set((state) => ({
      survival: toggleVolumeRuleCount(
        state.survival,
        count,
        state.neighborhoodId,
      ),
    }));
  },
}));

function createCubicDimensions(resolution: number) {
  return {
    width: resolution,
    height: resolution,
    depth: resolution,
  };
}

function normalizeVolumeResolution(resolution: number) {
  if (!Number.isFinite(resolution)) {
    return DEFAULT_VOLUME_RESOLUTION;
  }

  return VOLUME_RESOLUTION_OPTIONS.reduce((closestOption, option) =>
    Math.abs(option - resolution) < Math.abs(closestOption - resolution)
      ? option
      : closestOption,
  );
}

function toggleVolumeRuleCount(
  counts: number[],
  count: number,
  neighborhoodId: VolumeNeighborhoodId,
) {
  const normalizedCount = clampInteger(
    count,
    0,
    getVolumeMaxNeighborCount(neighborhoodId),
  );

  return counts.includes(normalizedCount)
    ? counts.filter((currentCount) => currentCount !== normalizedCount)
    : [...counts, normalizedCount].sort((left, right) => left - right);
}

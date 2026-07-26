import { create } from 'zustand';
import {
  DEFAULT_VOLUME_BACKGROUND_COLOR,
  DEFAULT_VOLUME_LIVE_COLOR,
  DEFAULT_VOLUME_RESOLUTION,
  VOLUME_RESOLUTION_OPTIONS,
} from '../constants/volumeDefaults';
import { createSeedValue } from '../simulation/seeding/seedRandom';
import type { VolumeInstrumentStore } from './volume/volumeTypes';

export const useVolumeInstrumentStore = create<VolumeInstrumentStore>((set) => ({
  autoRotate: false,
  backgroundColor: DEFAULT_VOLUME_BACKGROUND_COLOR,
  cameraResetToken: 0,
  gridDimensions: createCubicDimensions(DEFAULT_VOLUME_RESOLUTION),
  liveColor: DEFAULT_VOLUME_LIVE_COLOR,
  seedValue: createSeedValue(),
  randomizeSeed: () => {
    set({ seedValue: createSeedValue() });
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

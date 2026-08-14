import { MAX_BRUSH_SIZE_CELLS } from '../../constants/defaults';
import {
  clampBrushParameters,
  DEFAULT_CUSTOM_BRUSH_SETTINGS,
  getDefaultBrushParameters,
} from '../../simulation/brush/brushMasks';
import { createSeedValue } from '../../simulation/seeding/seedRandom';
import { getSeedPattern } from '../../simulation/seeding/seedPatterns';
import {
  DEFAULT_FIXED_PATTERN_SELECTION,
  normalizeFixedPatternSelection,
} from '../../simulation/patterns/fixedPattern';
import { clampInteger } from '../../utilities/numberUtils';
import type {
  BrushSlice,
  InstrumentSliceCreator,
} from './instrumentTypes';

export const createBrushSlice: InstrumentSliceCreator<BrushSlice> = (set) => ({
  brushEnabled: false,
  previewVisible: true,
  brushApplicationMode: 'stroke',
  brushShape: 'square',
  brushSize: 3,
  brushSizeOverride: null,
  customBrushAvailable: false,
  customBrushPatternId: DEFAULT_CUSTOM_BRUSH_SETTINGS.patternId,
  customBrushParameters: DEFAULT_CUSTOM_BRUSH_SETTINGS.parameters,
  customBrushSeedValue: DEFAULT_CUSTOM_BRUSH_SETTINGS.seedValue,
  fixedBrushPattern: normalizeFixedPatternSelection(
    DEFAULT_FIXED_PATTERN_SELECTION,
  ),
  toggleBrush: () => {
    set((state) => ({ brushEnabled: !state.brushEnabled }));
  },
  setBrushApplicationMode: (brushApplicationMode) => {
    set({ brushApplicationMode });
  },
  setBrushShape: (brushShape) => {
    set({ brushShape });
  },
  setPreviewVisible: (previewVisible) => {
    set({ previewVisible });
  },
  setBrushSize: (brushSize) => {
    set((state) => {
      const nextBrushSize = clampBrushSize(brushSize);

      return {
        brushSize: nextBrushSize,
        brushSizeOverride: null,
        customBrushParameters: clampBrushParameters(
          state.customBrushPatternId,
          state.customBrushParameters,
          nextBrushSize,
        ),
      };
    });
  },
  setBrushSizeOverride: (brushSizeOverride) => {
    set({
      brushSizeOverride: brushSizeOverride === null
        ? null
        : Math.max(1, Math.floor(brushSizeOverride)),
    });
  },
  selectCustomBrushPattern: (patternId) => {
    set((state) => ({
      customBrushPatternId: patternId,
      customBrushParameters: getDefaultBrushParameters(patternId, state.brushSize),
      customBrushSeedValue: getSeedPattern(patternId).stochastic
        ? createSeedValue()
        : state.customBrushSeedValue,
    }));
  },
  setCustomBrushParameter: (id, value) => {
    set((state) => ({
      customBrushParameters: clampBrushParameters(
        state.customBrushPatternId,
        {
          ...state.customBrushParameters,
          [id]: value,
        },
        state.brushSize,
      ),
    }));
  },
  setCustomBrushSeedValue: (customBrushSeedValue) => {
    set({ customBrushSeedValue });
  },
  rerollCustomBrush: () => {
    set((state) => ({
      customBrushSeedValue: getSeedPattern(state.customBrushPatternId).stochastic
        ? createSeedValue()
        : state.customBrushSeedValue,
    }));
  },
  useCustomBrush: () => {
    set({ brushShape: 'custom', customBrushAvailable: true });
  },
});

function clampBrushSize(size: number) {
  return clampInteger(size, 1, MAX_BRUSH_SIZE_CELLS);
}

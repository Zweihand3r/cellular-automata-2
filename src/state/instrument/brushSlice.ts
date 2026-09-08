import { MAX_BRUSH_SIZE_CELLS } from '../../constants/defaults';
import {
  DEFAULT_BRUSH_AGE_STEP,
  DEFAULT_BRUSH_TRAIL_STEP,
  DEFAULT_BRUSH_REFRACTORY_STATE,
  DEFAULT_BRUSH_STAMP_MODE,
} from '../../constants/brushOptions';
import { MAX_PHASE_LENGTH_STEPS } from '../../constants/visualPresets';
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
import { MAX_RULE_STATE_COUNT } from '../../simulation/rules/ruleStateCount';
import type {
  BrushSlice,
  InstrumentSliceCreator,
} from './instrumentTypes';
import {
  cancelPendingPatternPayload,
  prepareLatestPatternPayload,
} from '../patternPayloadActions';

export const createBrushSlice: InstrumentSliceCreator<BrushSlice> = (set, get) => ({
  brushEnabled: false,
  previewVisible: true,
  brushApplicationMode: 'stroke',
  brushStampMode: DEFAULT_BRUSH_STAMP_MODE,
  brushAgeStep: DEFAULT_BRUSH_AGE_STEP,
  brushTrailStep: DEFAULT_BRUSH_TRAIL_STEP,
  brushRefractoryState: DEFAULT_BRUSH_REFRACTORY_STATE,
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
  setBrushStampMode: (brushStampMode) => {
    set({ brushStampMode });
  },
  setBrushAgeStep: (brushAgeStep) => {
    set({
      brushAgeStep: clampInteger(brushAgeStep, 0, MAX_PHASE_LENGTH_STEPS),
    });
  },
  setBrushTrailStep: (brushTrailStep) => {
    set({
      brushTrailStep: clampInteger(brushTrailStep, 0, MAX_PHASE_LENGTH_STEPS),
    });
  },
  setBrushRefractoryState: (brushRefractoryState) => {
    set({
      brushRefractoryState: clampInteger(
        brushRefractoryState,
        1,
        MAX_RULE_STATE_COUNT - 2,
      ),
    });
  },
  setBrushShape: async (brushShape) => {
    if (
      brushShape === 'pattern'
      && !(await prepareLatestPatternPayload(
        'brush',
        get().fixedBrushPattern.patternId,
      ))
    ) {
      return;
    }

    if (brushShape !== 'pattern') {
      cancelPendingPatternPayload('brush');
    }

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
  selectFixedBrushPattern: async (patternId) => {
    if (!(await prepareLatestPatternPayload('brush', patternId))) {
      return;
    }

    set((state) => ({
      brushShape: 'pattern',
      fixedBrushPattern: normalizeFixedPatternSelection({
        patternId,
        transform: state.fixedBrushPattern.transform,
      }),
    }));
  },
  setFixedBrushPattern: async (fixedBrushPattern) => {
    if (!(await prepareLatestPatternPayload(
      'brush',
      fixedBrushPattern.patternId,
    ))) {
      return;
    }

    set({
      brushShape: 'pattern',
      fixedBrushPattern: normalizeFixedPatternSelection(fixedBrushPattern),
    });
  },
  useCustomBrush: () => {
    cancelPendingPatternPayload('brush');
    set({ brushShape: 'custom', customBrushAvailable: true });
  },
  useFixedPatternBrush: async () => {
    if (!(await prepareLatestPatternPayload(
      'brush',
      get().fixedBrushPattern.patternId,
    ))) {
      return;
    }

    set({ brushShape: 'pattern' });
  },
});

function clampBrushSize(size: number) {
  return clampInteger(size, 1, MAX_BRUSH_SIZE_CELLS);
}

import {
  DEFAULT_SEED_LINEAGE_STAMP_MODE,
  type SeedAgeStampMode,
} from '../../constants/seedOptions';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import { resolveSeedPresetParameters } from '../../simulation/seeding/seedPresets';
import { createSeedValue } from '../../simulation/seeding/seedRandom';
import {
  clampSeedParameters,
  DEFAULT_SEED_SETTINGS,
  getDefaultSeedParameters,
  getSeedPattern,
} from '../../simulation/seeding/seedPatterns';
import type {
  SeedPreset,
  SeedSettings,
} from '../../simulation/seeding/seedTypes';
import type {
  InstrumentSliceCreator,
  SeedSlice,
} from './instrumentTypes';
import { notifyInstrumentSnapshotCaptured } from './snapshotCapture';

const initialSeedValue = createSeedValue();

export const createSeedSlice: InstrumentSliceCreator<SeedSlice> = (
  set,
  get,
) => ({
  seedApplyToken: 0,
  seedPatternId: DEFAULT_SEED_SETTINGS.patternId,
  seedParameters: DEFAULT_SEED_SETTINGS.parameters,
  seedValue: initialSeedValue,
  seedAgeStampMode: DEFAULT_SEED_SETTINGS.ageStampMode,
  seedLineageStampMode: DEFAULT_SEED_LINEAGE_STAMP_MODE,
  seedInverted: DEFAULT_SEED_SETTINGS.inverted,
  seedPreviewWasPlaying: null,
  seedDesignerPreviewActive: false,
  seedDesignerPreviewWasPlaying: null,
  applyCurrentSeed: () => {
    set((state) => ({ seedApplyToken: state.seedApplyToken + 1 }));
  },
  rerollSeed: () => {
    set((state) => ({
      seedApplyToken: state.seedApplyToken + 1,
      seedValue: getSeedPattern(state.seedPatternId).stochastic
        ? createSeedValue()
        : state.seedValue,
    }));
    notifyInstrumentSnapshotCaptured('seed-reroll');
  },
  reseedCanvas: () => {
    const state = get();

    if (getSeedPattern(state.seedPatternId).stochastic) {
      state.rerollSeed();
      return;
    }

    state.applyCurrentSeed();
  },
  selectSeedPattern: (patternId) => {
    set((state) => ({
      seedPatternId: patternId,
      seedParameters: getDefaultSeedParameters(patternId, state.gridMetrics),
      seedValue: getSeedPattern(patternId).stochastic
        ? createSeedValue()
        : state.seedValue,
    }));
  },
  selectSeedPreset: (preset) => {
    const state = get();
    const settings = createSeedSettingsFromPreset(
      preset,
      state.gridMetrics,
      state.seedAgeStampMode,
      state.seedInverted,
    );

    set((state) => ({
      seedApplyToken: state.seedApplyToken + 1,
      ...createSeedStatePatch(settings),
    }));
  },
  selectSeedPresetPreview: (preset) => {
    const state = get();
    const settings = createSeedSettingsFromPreset(
      preset,
      state.gridMetrics,
      state.seedAgeStampMode,
      state.seedInverted,
    );

    set(createSeedStatePatch(settings));
  },
  setSeedParameter: (id, value) => {
    set((state) => ({
      seedApplyToken: state.seedApplyToken + 1,
      seedParameters: clampSeedParameters(
        state.seedPatternId,
        {
          ...state.seedParameters,
          [id]: value,
        },
        state.gridMetrics,
      ),
    }));
  },
  setSeedParameterPreview: (id, value) => {
    set((state) => ({
      seedParameters: clampSeedParameters(
        state.seedPatternId,
        {
          ...state.seedParameters,
          [id]: value,
        },
        state.gridMetrics,
      ),
    }));
  },
  setSeedAgeStampMode: (seedAgeStampMode) => {
    set({ seedAgeStampMode });
  },
  setSeedLineageStampMode: (seedLineageStampMode) => {
    set({ seedLineageStampMode });
  },
  setSeedInverted: (seedInverted) => {
    set({ seedInverted });
  },
  setSeedValue: (seedValue) => {
    set({ seedValue });
  },
  randomizeSeedValue: () => {
    set({ seedValue: createSeedValue() });
  },
  beginSeedParameterPreview: () => {
    set((state) => {
      if (state.seedPreviewWasPlaying !== null) {
        return state;
      }

      return {
        isPlaying: false,
        seedPreviewWasPlaying: state.isPlaying,
      };
    });
  },
  endSeedParameterPreview: () => {
    set((state) => {
      if (state.seedPreviewWasPlaying === null) {
        return state;
      }

      return {
        isPlaying: state.seedPreviewWasPlaying,
        seedPreviewWasPlaying: null,
      };
    });
  },
  beginSeedDesignerPreview: () => {
    set((state) => {
      if (state.seedDesignerPreviewActive) {
        return state;
      }

      return {
        isPlaying: false,
        seedDesignerPreviewActive: true,
        seedDesignerPreviewWasPlaying: state.isPlaying,
      };
    });
  },
  endSeedDesignerPreview: () => {
    set((state) => {
      if (!state.seedDesignerPreviewActive) {
        return state;
      }

      return {
        isPlaying: state.seedDesignerPreviewWasPlaying ?? state.isPlaying,
        seedDesignerPreviewActive: false,
        seedDesignerPreviewWasPlaying: null,
      };
    });
  },
});

function createSeedSettingsFromPreset(
  preset: SeedPreset,
  gridMetrics: GridMetrics,
  ageStampMode: SeedAgeStampMode,
  inverted: boolean,
): SeedSettings {
  return {
    ageStampMode,
    inverted,
    patternId: preset.patternId,
    seedValue: preset.seedValue ?? createSeedValue(),
    parameters: clampSeedParameters(
      preset.patternId,
      resolveSeedPresetParameters(preset, gridMetrics),
      gridMetrics,
    ),
  };
}

function createSeedStatePatch(settings: SeedSettings) {
  return {
    seedAgeStampMode: settings.ageStampMode,
    seedInverted: settings.inverted,
    seedPatternId: settings.patternId,
    seedParameters: settings.parameters,
    seedValue: settings.seedValue,
  };
}

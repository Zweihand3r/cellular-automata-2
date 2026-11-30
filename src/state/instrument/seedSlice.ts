import {
  DEFAULT_SEED_LINEAGE_STAMP_MODE,
  type SeedAgeStampMode,
  type SeedAgeStampRamp,
} from '../../constants/seedOptions';
import {
  clampSeedAgeStampRamp,
  seedAgeStampUsesSeedValue,
} from '../../simulation/seeding/seedAgeStamp';
import type { PatternId } from '../../constants/patterns/patternDefinitions';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import {
  clampFixedPatternPlacement,
  DEFAULT_FIXED_PATTERN_SETTINGS,
  normalizeFixedPatternSettings,
  replaceFixedPatternSelection,
  type FixedPatternSelection,
} from '../../simulation/patterns/fixedPattern';
import { DEFAULT_IMAGE_SEED_SETTINGS } from '../../simulation/seeding/imageSeedData';
import {
  resolveSeedPresetParameters,
} from '../../simulation/seeding/seedPresets';
import { createSeedValue } from '../../simulation/seeding/seedRandom';
import {
  getImageSeedLineageEncoding,
  resolveConfiguredSeedLineageEncoding,
} from '../../simulation/seeding/seedLineages';
import {
  clampSeedRegion,
  createSeedRegionGridMetrics,
} from '../../simulation/seeding/seedRegion';
import {
  clampSeedParameters,
  DEFAULT_SEED_SETTINGS,
  getDefaultSeedParameters,
  getSeedPattern,
  isSeedStochastic,
} from '../../simulation/seeding/seedPatterns';
import type {
  ImageSeedInterpretation,
  SeedPreset,
  SeedRegion,
  SeedSettings,
} from '../../simulation/seeding/seedTypes';
import { clamp } from '../../utilities/numberUtils';
import type {
  InstrumentSliceCreator,
  InstrumentStore,
  SeedSlice,
} from './instrumentTypes';
import { notifyInstrumentSnapshotCaptured } from './snapshotCapture';
import {
  cancelPendingPatternPayload,
  prepareLatestPatternPayload,
} from '../patternPayloadActions';

const initialSeedValue = createSeedValue();

export const createSeedSlice: InstrumentSliceCreator<SeedSlice> = (
  set,
  get,
) => ({
  fixedSeedPattern: normalizeFixedPatternSettings(
    DEFAULT_FIXED_PATTERN_SETTINGS,
  ),
  seedApplyToken: 0,
  seedModeId: DEFAULT_SEED_SETTINGS.patternId,
  seedPatternId: DEFAULT_SEED_SETTINGS.patternId,
  seedParameters: DEFAULT_SEED_SETTINGS.parameters,
  seedRegion: DEFAULT_SEED_SETTINGS.region,
  seedValue: initialSeedValue,
  seedAgeStampMode: DEFAULT_SEED_SETTINGS.ageStampMode,
  seedAgeStampRamp: DEFAULT_SEED_SETTINGS.ageStampRamp,
  seedLineageStampMode: DEFAULT_SEED_LINEAGE_STAMP_MODE,
  seedInverted: DEFAULT_SEED_SETTINGS.inverted,
  imageSeedAsset: null,
  imageSeedFit: DEFAULT_IMAGE_SEED_SETTINGS.fit,
  imageSeedInterpretation: DEFAULT_IMAGE_SEED_SETTINGS.interpretation,
  imageSeedMaskSource: DEFAULT_IMAGE_SEED_SETTINGS.maskSource,
  imageSeedThreshold: DEFAULT_IMAGE_SEED_SETTINGS.threshold,
  seedPreviewWasPlaying: null,
  seedPreviewInspectionMode: 'age',
  seedDesignerPreviewActive: false,
  seedDesignerPreviewWasPlaying: null,
  applyFixedSeedPattern: async (patternId) => {
    const requestedPatternId = typeof patternId === 'string'
      ? patternId
      : patternId.patternId;
    if (!(await prepareLatestPatternPayload('seed', requestedPatternId))) {
      return;
    }

    set((state) => createFixedPatternSelectionPatch(
      state,
      patternId,
      true,
    ));
  },
  applyCurrentSeed: async () => {
    const currentState = get();

    if (currentState.seedModeId === 'image' && !currentState.imageSeedAsset) {
      return;
    }

    if (currentState.seedModeId === 'fixed') {
      const patternId = currentState.fixedSeedPattern.patternId;
      if (
        !(await prepareLatestPatternPayload('seed', patternId))
        || get().seedModeId !== 'fixed'
        || get().fixedSeedPattern.patternId !== patternId
      ) {
        return;
      }
    }

    set((state) => createCurrentSeedApplyPatch(state));
  },
  rerollSeed: () => {
    const currentState = get();

    if (currentState.seedModeId === 'image') {
      void currentState.applyCurrentSeed();
      return;
    }

    // Fixed patterns take their seed value only for seeded age stamps.
    if (currentState.seedModeId === 'fixed') {
      if (seedAgeStampUsesSeedValue(currentState.seedAgeStampMode)) {
        set({ seedValue: createSeedValue() });
      }

      void currentState.applyCurrentSeed();
      return;
    }

    set((state) => ({
      lineageEncoding: 'indexed',
      seedApplyToken: state.seedApplyToken + 1,
      seedValue: isSeedStochastic(
        state.seedPatternId,
        state.seedParameters,
        state.seedAgeStampMode,
      )
        ? createSeedValue()
        : state.seedValue,
    }));
    notifyInstrumentSnapshotCaptured('2d', 'seed-reroll');
  },
  reseedCanvas: () => {
    const state = get();

    if (state.seedModeId === 'image' || state.seedModeId === 'fixed') {
      state.rerollSeed();
      return;
    }

    if (isSeedStochastic(
      state.seedPatternId,
      state.seedParameters,
      state.seedAgeStampMode,
    )) {
      state.rerollSeed();
      return;
    }

    void state.applyCurrentSeed();
  },
  selectSeedMode: async (modeId) => {
    if (modeId === 'image' || modeId === 'fixed') {
      if (
        modeId === 'fixed'
        && !(await prepareLatestPatternPayload(
          'seed',
          get().fixedSeedPattern.patternId,
        ))
      ) {
        return;
      }

      if (modeId === 'image') {
        cancelPendingPatternPayload('seed');
      }

      set({ seedModeId: modeId });
      return;
    }

    get().selectSeedPattern(modeId);
  },
  selectSeedPattern: (patternId) => {
    cancelPendingPatternPayload('seed');
    set((state) => ({
      seedModeId: patternId,
      seedPatternId: patternId,
      seedParameters: getDefaultSeedParameters(
        patternId,
        createSeedRegionGridMetrics(
          state.seedRegion,
          state.gridMetrics,
        ),
      ),
      seedValue: getSeedPattern(patternId).stochastic
        ? createSeedValue()
        : state.seedValue,
    }));
  },
  selectSeedPreset: (preset) => {
    cancelPendingPatternPayload('seed');
    const state = get();
    const settings = createSeedSettingsFromPreset(
      preset,
      state.gridMetrics,
      state.seedRegion,
      state.seedAgeStampMode,
      state.seedAgeStampRamp,
      state.seedInverted,
    );

    set((state) => ({
      lineageEncoding: 'indexed',
      seedApplyToken: state.seedApplyToken + 1,
      ...createSeedStatePatch(settings),
    }));
  },
  selectSeedPresetPreview: (preset) => {
    cancelPendingPatternPayload('seed');
    const state = get();
    const settings = createSeedSettingsFromPreset(
      preset,
      state.gridMetrics,
      state.seedRegion,
      state.seedAgeStampMode,
      state.seedAgeStampRamp,
      state.seedInverted,
    );

    set(createSeedStatePatch(settings));
  },
  selectFixedSeedPatternPreview: async (patternId) => {
    const requestedPatternId = typeof patternId === 'string'
      ? patternId
      : patternId.patternId;
    if (!(await prepareLatestPatternPayload('seed', requestedPatternId))) {
      return;
    }

    set((state) => createFixedPatternSelectionPatch(
      state,
      patternId,
      false,
    ));
  },
  setSeedParameter: (id, value) => {
    set((state) => ({
      lineageEncoding: 'indexed',
      seedApplyToken: state.seedApplyToken + 1,
      seedParameters: clampSeedParameters(
        state.seedPatternId,
        {
          ...state.seedParameters,
          [id]: value,
        },
        createSeedRegionGridMetrics(
          state.seedRegion,
          state.gridMetrics,
        ),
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
        createSeedRegionGridMetrics(
          state.seedRegion,
          state.gridMetrics,
        ),
      ),
    }));
  },
  setSeedRegion: (region) => {
    set((state) => createSeedRegionPatch(state, region, true));
  },
  setSeedRegionPreview: (region) => {
    set((state) => createSeedRegionPatch(state, region, false));
  },
  setFixedSeedPattern: async (settings) => {
    if (!(await prepareLatestPatternPayload('seed', settings.patternId))) {
      return;
    }

    set((state) => ({
      fixedSeedPattern: clampFixedPatternPlacement(
        settings,
        state.gridMetrics.columns,
        state.gridMetrics.rows,
      ),
      lineageEncoding: 'indexed',
      seedApplyToken: state.seedApplyToken + 1,
    }));
  },
  setFixedSeedPatternPreview: async (settings) => {
    if (!(await prepareLatestPatternPayload('seed', settings.patternId))) {
      return;
    }

    set((state) => ({
      fixedSeedPattern: clampFixedPatternPlacement(
        settings,
        state.gridMetrics.columns,
        state.gridMetrics.rows,
      ),
    }));
  },
  setSeedPreviewInspectionMode: (seedPreviewInspectionMode) => {
    set({ seedPreviewInspectionMode });
  },
  setSeedAgeStampMode: (seedAgeStampMode) => {
    set({ seedAgeStampMode });
  },
  setSeedAgeStampRamp: (seedAgeStampRamp) => {
    set({ seedAgeStampRamp: clampSeedAgeStampRamp(seedAgeStampRamp) });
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
  setImageSeedAsset: (imageSeedAsset) => {
    set((state) => ({
      imageSeedAsset,
      ...(state.seedModeId === 'image'
        ? {
            lineageEncoding: getImageSeedLineageEncoding(
              state.imageSeedInterpretation,
            ),
            seedApplyToken: state.seedApplyToken + 1,
          }
        : {}),
    }));
  },
  setImageSeedAssetPreview: (imageSeedAsset) => {
    set({ imageSeedAsset });
  },
  setImageSeedFit: (imageSeedFit) => {
    set((state) => ({
      imageSeedFit,
      ...createLiveImageSeedApplyPatch(state),
    }));
  },
  setImageSeedFitPreview: (imageSeedFit) => {
    set({ imageSeedFit });
  },
  setImageSeedInterpretation: (imageSeedInterpretation) => {
    set((state) => ({
      imageSeedInterpretation,
      ...createLiveImageSeedApplyPatch(state, imageSeedInterpretation),
      ...createTonalVisualLayerPatch(state, imageSeedInterpretation),
    }));
  },
  setImageSeedInterpretationPreview: (imageSeedInterpretation) => {
    set((state) => ({
      imageSeedInterpretation,
      ...createTonalVisualLayerPatch(state, imageSeedInterpretation),
    }));
  },
  setImageSeedMaskSource: (imageSeedMaskSource) => {
    set((state) => ({
      imageSeedMaskSource,
      ...createLiveImageSeedApplyPatch(state),
    }));
  },
  setImageSeedMaskSourcePreview: (imageSeedMaskSource) => {
    set({ imageSeedMaskSource });
  },
  setImageSeedInverted: (seedInverted) => {
    set((state) => ({
      seedInverted,
      ...createLiveImageSeedApplyPatch(state),
    }));
  },
  setImageSeedInvertedPreview: (seedInverted) => {
    set({ seedInverted });
  },
  setImageSeedThreshold: (imageSeedThreshold) => {
    set((state) => ({
      imageSeedThreshold: clamp(imageSeedThreshold, 0, 1),
      ...createLiveImageSeedApplyPatch(state),
    }));
  },
  setImageSeedThresholdPreview: (imageSeedThreshold) => {
    set({ imageSeedThreshold: clamp(imageSeedThreshold, 0, 1) });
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
  currentRegion: SeedRegion,
  ageStampMode: SeedAgeStampMode,
  ageStampRamp: SeedAgeStampRamp,
  inverted: boolean,
): SeedSettings {
  const region = clampSeedRegion(
    currentRegion,
    gridMetrics,
  );
  const regionGridMetrics = createSeedRegionGridMetrics(
    region,
    gridMetrics,
  );

  return {
    ageStampMode,
    ageStampRamp,
    inverted,
    patternId: preset.patternId,
    region,
    seedValue: preset.seedValue ?? createSeedValue(),
    parameters: clampSeedParameters(
      preset.patternId,
      resolveSeedPresetParameters(preset, regionGridMetrics),
      regionGridMetrics,
    ),
  };
}

function createSeedStatePatch(settings: SeedSettings) {
  return {
    seedModeId: settings.patternId,
    seedAgeStampMode: settings.ageStampMode,
    seedAgeStampRamp: settings.ageStampRamp,
    seedInverted: settings.inverted,
    seedPatternId: settings.patternId,
    seedParameters: settings.parameters,
    seedRegion: settings.region,
    seedValue: settings.seedValue,
  };
}

function createFixedPatternSelectionPatch(
  state: InstrumentStore,
  selection: PatternId | FixedPatternSelection,
  appliesSeed: boolean,
) {
  const nextSelection = typeof selection === 'string'
    ? {
        patternId: selection,
        transform: state.fixedSeedPattern.transform,
      }
    : selection;

  return {
    fixedSeedPattern: clampFixedPatternPlacement(
      replaceFixedPatternSelection(
        state.fixedSeedPattern,
        nextSelection,
      ),
      state.gridMetrics.columns,
      state.gridMetrics.rows,
    ),
    seedModeId: 'fixed' as const,
    ...(appliesSeed
      ? {
          lineageEncoding: 'indexed' as const,
          seedApplyToken: state.seedApplyToken + 1,
        }
      : {}),
  };
}

function createSeedRegionPatch(
  state: InstrumentStore,
  region: SeedSettings['region'],
  appliesSeed: boolean,
) {
  const seedRegion = clampSeedRegion(region, state.gridMetrics);
  const patternGrid = createSeedRegionGridMetrics(
    seedRegion,
    state.gridMetrics,
  );

  return {
    ...(appliesSeed
      ? {
          lineageEncoding: 'indexed' as const,
          seedApplyToken: state.seedApplyToken + 1,
        }
      : {}),
    seedParameters: clampSeedParameters(
      state.seedPatternId,
      state.seedParameters,
      patternGrid,
    ),
    seedRegion,
  };
}

function createCurrentSeedApplyPatch(state: InstrumentStore) {
  const lineageEncoding = resolveConfiguredSeedLineageEncoding({
    imageAvailable: Boolean(state.imageSeedAsset),
    imageInterpretation: state.imageSeedInterpretation,
    modeId: state.seedModeId,
  });

  return {
    lineageEncoding: lineageEncoding ?? state.lineageEncoding,
    seedApplyToken: state.seedApplyToken + 1,
  };
}

function createLiveImageSeedApplyPatch(
  state: InstrumentStore,
  imageSeedInterpretation = state.imageSeedInterpretation,
) {
  return state.seedModeId === 'image' && state.imageSeedAsset
    ? {
        lineageEncoding: getImageSeedLineageEncoding(imageSeedInterpretation),
        seedApplyToken: state.seedApplyToken + 1,
      }
    : {};
}

function createTonalVisualLayerPatch(
  state: InstrumentStore,
  imageSeedInterpretation: ImageSeedInterpretation,
) {
  return state.seedModeId === 'image' &&
    imageSeedInterpretation !== 'binary' &&
    !state.visualLayers.age
    ? { visualLayers: { ...state.visualLayers, age: true } }
    : {};
}

import { create } from 'zustand';
import {
  DEFAULT_BURST_STEPS,
  MAX_BURST_STEPS,
  MIN_BURST_STEPS,
} from '../constants/defaults';
import {
  DEFAULT_LINEAGES,
  hasMultipleLineages,
  INACTIVE_LINEAGE_COLOR,
} from '../constants/lineages';
import {
  DEFAULT_SEED_AGE_STAMP_MODE,
  DEFAULT_SEED_LINEAGE_STAMP_MODE,
} from '../constants/seedOptions';
import {
  applyGradientTimingPreset,
  clampPosition,
  MAX_AGE_GRADIENT_STOPS,
  MAX_PHASE_LENGTH_STEPS,
} from '../constants/visualPresets';
import {
  DEFAULT_VOLUME_AGE_GRADIENT_STOPS,
  DEFAULT_VOLUME_AGE_LENGTH,
  DEFAULT_VOLUME_AGE_LOOP,
  DEFAULT_VOLUME_COLOR_MODE,
  DEFAULT_VOLUME_BACKGROUND_COLOR,
  DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT,
  DEFAULT_VOLUME_NEIGHBORHOOD,
  DEFAULT_VOLUME_LIVE_COLOR,
  DEFAULT_VOLUME_RESOLUTION,
  DEFAULT_VOLUME_RULES,
  DEFAULT_VOLUME_SPEED,
  getVolumeMaxNeighborCount,
  MAX_VOLUME_SPEED,
  MIN_VOLUME_SPEED,
  VOLUME_RESOLUTION_OPTIONS,
} from '../constants/volumeDefaults';
import { createSeedValue } from '../simulation/seeding/seedRandom';
import {
  clampVolumeSeedParameters,
  DEFAULT_VOLUME_SEED_PATTERN_ID,
  getDefaultVolumeSeedParameters,
  getVolumeSeedPattern,
  isVolumeSeedStochastic,
} from '../simulation/volume/seeding/volumeSeedPatterns';
import { clamp, clampInteger } from '../utilities/numberUtils';
import type {
  VolumeInstrumentState,
  VolumeInstrumentStore,
  VolumeNeighborhoodId,
} from './volume/volumeTypes';
import {
  addVolumeLineage,
  removeVolumeLineage,
  swapVolumeLineageIdentity,
} from './volume/volumeLineages';

const initialVolumeGridDimensions = createCubicDimensions(
  DEFAULT_VOLUME_RESOLUTION,
);

export const useVolumeInstrumentStore = create<VolumeInstrumentStore>((set) => ({
  ageGradientStops: DEFAULT_VOLUME_AGE_GRADIENT_STOPS.map(
    (stop) => ({ ...stop }),
  ),
  ageLength: DEFAULT_VOLUME_AGE_LENGTH,
  ageLoop: DEFAULT_VOLUME_AGE_LOOP,
  autoRotate: false,
  backgroundColor: DEFAULT_VOLUME_BACKGROUND_COLOR,
  birth: [...DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD].birth],
  burstSteps: DEFAULT_BURST_STEPS,
  burstToken: 0,
  cameraResetToken: 0,
  clearToken: 0,
  colorMode: DEFAULT_VOLUME_COLOR_MODE,
  gridDimensions: initialVolumeGridDimensions,
  isPlaying: false,
  lineageColorEnabled: false,
  lineageMixAmount: DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT,
  lineageMutation: null,
  lineageMutationToken: 0,
  lineages: DEFAULT_LINEAGES.map((lineage) => ({ ...lineage })),
  liveColor: DEFAULT_VOLUME_LIVE_COLOR,
  neighborhoodId: DEFAULT_VOLUME_NEIGHBORHOOD,
  selectedLineageId: 0,
  seedApplyToken: 0,
  seedAgeStampMode: DEFAULT_SEED_AGE_STAMP_MODE,
  seedInverted: false,
  seedLineageStampMode: DEFAULT_SEED_LINEAGE_STAMP_MODE,
  seedParameters: getDefaultVolumeSeedParameters(
    DEFAULT_VOLUME_SEED_PATTERN_ID,
    initialVolumeGridDimensions,
  ),
  seedPatternId: DEFAULT_VOLUME_SEED_PATTERN_ID,
  seedValue: createSeedValue(),
  speed: DEFAULT_VOLUME_SPEED,
  stepToken: 0,
  survival: [...DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD].survival],
  wrapVolume: false,
  addAgeGradientStop: () => {
    set((state) => {
      if (state.ageGradientStops.length >= MAX_AGE_GRADIENT_STOPS) {
        return state;
      }

      const lastStop =
        state.ageGradientStops[state.ageGradientStops.length - 1];

      return {
        ageGradientStops: [
          ...state.ageGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_VOLUME_LIVE_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  applySeed: () => {
    set((state) => ({ seedApplyToken: state.seedApplyToken + 1 }));
  },
  burst: () => {
    set((state) => state.isPlaying
      ? state
      : { burstToken: state.burstToken + 1 });
  },
  clearVolume: () => {
    set((state) => ({ clearToken: state.clearToken + 1 }));
  },
  applyAgeGradientTimingPreset: (timingPresetId) => {
    set((state) => ({
      ageGradientStops: applyGradientTimingPreset(
        state.ageGradientStops,
        timingPresetId,
      ),
      colorMode: 'age',
    }));
  },
  createLineage: () => {
    set((state) => {
      const result = addVolumeLineage(state.lineages);

      if (!result) {
        return state;
      }

      return {
        lineageColorEnabled: true,
        lineages: result.lineages,
        selectedLineageId: result.addedLineageId,
      };
    });
  },
  deleteLineage: (lineageId) => {
    set((state) => {
      const result = removeVolumeLineage(state.lineages, lineageId);

      if (!result) {
        return state;
      }

      const lineageFeaturesRemain = hasMultipleLineages(result.lineages);
      const lineages = lineageFeaturesRemain
        ? result.lineages
        : result.lineages.map((lineage) => (
            lineage.id === 0
              ? { ...lineage, color: INACTIVE_LINEAGE_COLOR }
              : lineage
          ));

      return {
        lineageColorEnabled:
          lineageFeaturesRemain && state.lineageColorEnabled,
        lineageMutation: {
          lineageId,
          type: 'remove-indexed' as const,
        },
        lineageMutationToken: state.lineageMutationToken + 1,
        lineages,
        selectedLineageId:
          state.selectedLineageId === lineageId
            ? result.previousLineageId
            : state.selectedLineageId,
      };
    });
  },
  reseedVolume: () => {
    set((state) => ({
      seedApplyToken: state.seedApplyToken + 1,
      seedValue: isVolumeSeedStochastic(
        state.seedPatternId,
        state.seedAgeStampMode,
      )
        ? createSeedValue()
        : state.seedValue,
    }));
  },
  resetCamera: () => {
    set((state) => ({
      cameraResetToken: state.cameraResetToken + 1,
    }));
  },
  removeAgeGradientStop: (index) => {
    set((state) => (
      state.ageGradientStops.length <= 2
        ? state
        : {
            ageGradientStops: state.ageGradientStops.filter(
              (_, stopIndex) => stopIndex !== index,
            ),
          }
    ));
  },
  selectInstrumentPreset: (preset) => {
    set((state) => {
      const resolution = normalizeVolumeResolution(
        preset.cubicResolution,
      );
      const gridDimensions = createCubicDimensions(resolution);
      const lineages = preset.lineages.map((lineage) => ({
        ...lineage,
      }));

      return {
        ageGradientStops: preset.ageGradientStops.map(
          (stop) => ({ ...stop }),
        ),
        ageLength: clampInteger(
          preset.ageLength,
          1,
          MAX_PHASE_LENGTH_STEPS,
        ),
        ageLoop: preset.ageLoop,
        backgroundColor: preset.backgroundColor,
        birth: [...preset.birth],
        colorMode: preset.colorMode,
        gridDimensions,
        lineageColorEnabled:
          hasMultipleLineages(lineages) &&
          preset.lineageColorEnabled,
        lineageMixAmount: clamp(preset.lineageMixAmount, 0, 1),
        lineageMutation: { type: 'reset-to-indexed' as const },
        lineageMutationToken: state.lineageMutationToken + 1,
        lineages,
        liveColor: preset.liveColor,
        neighborhoodId: preset.neighborhoodId,
        seedAgeStampMode: preset.seedAgeStampMode,
        seedApplyToken: state.seedApplyToken + 1,
        seedInverted: preset.seedInverted,
        seedLineageStampMode: 'all',
        seedParameters: clampVolumeSeedParameters(
          preset.seedPatternId,
          preset.seedParameters,
          gridDimensions,
        ),
        seedPatternId: preset.seedPatternId,
        seedValue: preset.seedValue,
        selectedLineageId: lineages[0]?.id ?? 0,
        survival: [...preset.survival],
        wrapVolume: preset.wrapVolume,
      };
    });
  },
  selectRulePreset: (preset) => {
    set({
      birth: [...preset.birth],
      neighborhoodId: preset.neighborhoodId,
      survival: [...preset.survival],
    });
  },
  selectLineage: (lineageId) => {
    set((state) => (
      state.lineages.some((lineage) => lineage.id === lineageId)
        ? { selectedLineageId: lineageId }
        : state
    ));
  },
  setAutoRotate: (autoRotate) => {
    set({ autoRotate });
  },
  setAgeLength: (ageLength) => {
    set({
      ageLength: clampInteger(
        ageLength,
        1,
        MAX_PHASE_LENGTH_STEPS,
      ),
    });
  },
  setAgeLoop: (ageLoop) => {
    set({ ageLoop });
  },
  setBackgroundColor: (backgroundColor) => {
    set({ backgroundColor });
  },
  setBurstSteps: (burstSteps) => {
    set({
      burstSteps: clampInteger(
        burstSteps,
        MIN_BURST_STEPS,
        MAX_BURST_STEPS,
      ),
    });
  },
  setColorMode: (colorMode) => {
    set({ colorMode });
  },
  setCubicResolution: (resolution) => {
    set((state) => {
      const gridDimensions = createCubicDimensions(
        normalizeVolumeResolution(resolution),
      );

      return {
        gridDimensions,
        seedParameters: clampVolumeSeedParameters(
          state.seedPatternId,
          state.seedParameters,
          gridDimensions,
        ),
      };
    });
  },
  setLineageColorEnabled: (lineageColorEnabled) => {
    set((state) => ({
      lineageColorEnabled:
        hasMultipleLineages(state.lineages) && lineageColorEnabled,
    }));
  },
  setLineageIdentityColor: (lineageId, color) => {
    set((state) => {
      if (!hasMultipleLineages(state.lineages)) {
        return state;
      }

      const lineages = swapVolumeLineageIdentity(
        state.lineages,
        lineageId,
        color,
      );

      return lineages ? { lineages } : state;
    });
  },
  setLineageMixAmount: (lineageMixAmount) => {
    set({ lineageMixAmount: clamp(lineageMixAmount, 0, 1) });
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
  setSeedAgeStampMode: (seedAgeStampMode) => {
    set({ seedAgeStampMode });
  },
  setSeedInverted: (seedInverted) => {
    set({ seedInverted });
  },
  setSeedLineageStampMode: (seedLineageStampMode) => {
    set({ seedLineageStampMode });
  },
  setSeedParameter: (parameterId, value) => {
    set((state) => ({
      seedParameters: clampVolumeSeedParameters(
        state.seedPatternId,
        {
          ...state.seedParameters,
          [parameterId]: value,
        },
        state.gridDimensions,
      ),
    }));
  },
  selectSeedPattern: (seedPatternId) => {
    set((state) => ({
      seedParameters: getDefaultVolumeSeedParameters(
        seedPatternId,
        state.gridDimensions,
      ),
      seedPatternId,
      seedValue: getVolumeSeedPattern(seedPatternId).stochastic
        ? createSeedValue()
        : state.seedValue,
    }));
  },
  setSeedValue: (seedValue) => {
    set({ seedValue });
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
  updateAgeGradientStop: (index, nextStop) => {
    set((state) => ({
      ageGradientStops: state.ageGradientStops.map(
        (stop, stopIndex) => (
          stopIndex === index
            ? {
                ...stop,
                ...nextStop,
                position: nextStop.position === undefined
                  ? stop.position
                  : clampPosition(nextStop.position),
              }
            : stop
        ),
      ),
    }));
  },
}));

export function applyVolumeInstrumentPatch(
  createPatch: (
    state: VolumeInstrumentState,
  ) => Partial<VolumeInstrumentState>,
) {
  useVolumeInstrumentStore.setState((state) => createPatch(state));
}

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

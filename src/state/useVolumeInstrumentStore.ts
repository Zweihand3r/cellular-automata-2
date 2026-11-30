import {
  DEFAULT_CAMERA_NAVIGATION,
  MAX_FLY_CAMERA_ACCELERATION,
  MAX_FLY_CAMERA_BRAKING,
  MAX_FLY_CAMERA_SPEED,
  MIN_FLY_CAMERA_ACCELERATION,
  MIN_FLY_CAMERA_BRAKING,
  MIN_FLY_CAMERA_SPEED,
} from '../constants/camera';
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
  DEFAULT_SEED_AGE_STAMP_RAMP,
  DEFAULT_SEED_LINEAGE_STAMP_MODE,
} from '../constants/seedOptions';
import { clampSeedAgeStampRamp } from '../simulation/seeding/seedAgeStamp';
import {
  applyGradientDistributionPreset,
  clampPosition,
  MAX_AGE_GRADIENT_STOPS,
  MAX_PHASE_LENGTH_STEPS,
} from '../constants/visualPresets';
import {
  DEFAULT_TRAIL_ONSET,
  DEFAULT_VISUAL_LAYERS,
} from '../constants/visualLayers';
import {
  cloneCellSizingSettings,
  DEFAULT_CELL_SIZING,
  DEFAULT_CELL_SIZING_ENABLED,
  setCellSizingProfile,
  setCellSizingProfileMode,
} from '../constants/cellSizing';
import { getVisualCompositionRecipe } from '../constants/visualCompositions';
import {
  DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT,
  DEFAULT_VOLUME_NEIGHBORHOOD,
  DEFAULT_VOLUME_MONO_COLOR,
  DEFAULT_VOLUME_RESOLUTION,
  DEFAULT_VOLUME_RULES,
  DEFAULT_VOLUME_SPEED,
  DEFAULT_VOLUME_WORLD_SHAPE,
  DEFAULT_VOLUME_BOUNDS_VISIBLE,
  DEFAULT_VOLUME_SHADOW_QUALITY,
  DEFAULT_VOLUME_GROUND_ENABLED,
  DEFAULT_VOLUME_GROUND_LIFT,
  DEFAULT_VOLUME_CLAY_ENABLED,
  MAX_VOLUME_GROUND_LIFT,
  MIN_VOLUME_GROUND_LIFT,
  getVolumeMaxNeighborCount,
  MAX_VOLUME_RESOLUTION,
  MAX_VOLUME_SPEED,
  MIN_VOLUME_RESOLUTION,
  MIN_VOLUME_SPEED,
} from '../constants/volumeDefaults';
import { createSeedValue } from '../simulation/seeding/seedRandom';
import {
  clampVolumeSeedRegion,
  createFullVolumeSeedRegion,
  reconcileVolumeSeedRegion,
  volumeSeedRegionDimensions,
} from '../simulation/seeding/seedRegion';
import {
  clampVolumeSeedParameters,
  DEFAULT_VOLUME_SEED_PATTERN_ID,
  getDefaultVolumeSeedParameters,
  getVolumeSeedPattern,
  isVolumeSeedStochastic,
} from '../simulation/volume/seeding/volumeSeedPatterns';
import {
  resolveVolumeSeedPresetParameters,
} from '../simulation/volume/seeding/volumeSeedPresets';
import type {
  VolumeSeedPreset,
} from '../simulation/volume/seeding/volumeSeedTypes';
import {
  normalizeVolumeStateCount,
} from '../simulation/volume/rules/volumeRule';
import { clamp, clampInteger } from '../utilities/numberUtils';
import { getStartupSessionVisualProfile } from '../visual/startupVisualProfile';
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
import { notifyInstrumentSnapshotCaptured } from './instrument/snapshotCapture';
import type { InstrumentSessionSnapshotSource } from './snapshots/snapshotTypes';

const initialVolumeGridDimensions = createCubicDimensions(
  DEFAULT_VOLUME_RESOLUTION,
);
const startupVolumeVisualProfile = getStartupSessionVisualProfile();

export const useVolumeInstrumentStore = create<VolumeInstrumentStore>((set) => ({
  ageGradientStops: startupVolumeVisualProfile.ageGradientStops.map(
    (stop) => ({ ...stop }),
  ),
  ageLength: startupVolumeVisualProfile.ageLength,
  ageLoop: startupVolumeVisualProfile.ageLoop,
  autoRotate: false,
  backgroundColor: startupVolumeVisualProfile.backgroundColor,
  boundsVisible: DEFAULT_VOLUME_BOUNDS_VISIBLE,
  shadowQuality: DEFAULT_VOLUME_SHADOW_QUALITY,
  groundEnabled: DEFAULT_VOLUME_GROUND_ENABLED,
  groundLift: DEFAULT_VOLUME_GROUND_LIFT,
  clayEnabled: DEFAULT_VOLUME_CLAY_ENABLED,
  birth: [...DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD].birth],
  burstSteps: DEFAULT_BURST_STEPS,
  burstToken: 0,
  cameraResetToken: 0,
  cellSizing: cloneCellSizingSettings(DEFAULT_CELL_SIZING),
  cellSizingEnabled: DEFAULT_CELL_SIZING_ENABLED,
  clearToken: 0,
  gridDimensions: initialVolumeGridDimensions,
  flyCameraAcceleration: DEFAULT_CAMERA_NAVIGATION.acceleration,
  flyCameraBraking: DEFAULT_CAMERA_NAVIGATION.braking,
  flyCameraSpeed: DEFAULT_CAMERA_NAVIGATION.speed,
  isPlaying: true,
  lineageColorEnabled: false,
  lineageMixAmount: DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT,
  lineageMutation: null,
  lineageMutationToken: 0,
  lineages: DEFAULT_LINEAGES.map((lineage) => ({ ...lineage })),
  monoColor: startupVolumeVisualProfile.monoColor,
  monoColorEnabled: true,
  neighborhoodId: DEFAULT_VOLUME_NEIGHBORHOOD,
  refractoryGradientStops:
    startupVolumeVisualProfile.refractoryGradientStops.map(
      (stop) => ({ ...stop }),
    ),
  selectedLineageId: 0,
  seedApplyToken: 0,
  seedAgeStampMode: DEFAULT_SEED_AGE_STAMP_MODE,
  seedAgeStampRamp: DEFAULT_SEED_AGE_STAMP_RAMP,
  seedDesignerPreviewActive: false,
  seedDesignerPreviewWasPlaying: null,
  seedInverted: false,
  seedInspectionAxis: 'z',
  seedInspectionMode: 'whole',
  seedInspectionPosition: 0.5,
  seedLineageStampMode: DEFAULT_SEED_LINEAGE_STAMP_MODE,
  seedParameters: getDefaultVolumeSeedParameters(
    DEFAULT_VOLUME_SEED_PATTERN_ID,
    initialVolumeGridDimensions,
  ),
  seedPatternId: DEFAULT_VOLUME_SEED_PATTERN_ID,
  seedPreviewWasPlaying: null,
  seedRegion: createFullVolumeSeedRegion(
    initialVolumeGridDimensions,
  ),
  seedValue: createSeedValue(),
  speed: DEFAULT_VOLUME_SPEED,
  stateCount:
    DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD].stateCount,
  stepToken: 0,
  survival: [...DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD].survival],
  trailGradientStops: startupVolumeVisualProfile.trailGradientStops.map(
    (stop) => ({ ...stop }),
  ),
  trailLength: startupVolumeVisualProfile.trailLength,
  trailLoop: startupVolumeVisualProfile.trailLoop,
  trailOnset: DEFAULT_TRAIL_ONSET,
  visualLayers: { ...DEFAULT_VISUAL_LAYERS },
  worldShape: DEFAULT_VOLUME_WORLD_SHAPE,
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
            color: lastStop?.color ?? DEFAULT_VOLUME_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  addRefractoryGradientStop: () => {
    set((state) => {
      if (
        state.refractoryGradientStops.length >=
        MAX_AGE_GRADIENT_STOPS
      ) {
        return state;
      }

      const lastStop = state.refractoryGradientStops[
        state.refractoryGradientStops.length - 1
      ];

      return {
        refractoryGradientStops: [
          ...state.refractoryGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_VOLUME_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  applySeed: () => {
    set((state) => ({ seedApplyToken: state.seedApplyToken + 1 }));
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
  burst: () => {
    set((state) => state.isPlaying || state.seedDesignerPreviewActive
      ? state
      : { burstToken: state.burstToken + 1 });
  },
  clearVolume: () => {
    set((state) => ({ clearToken: state.clearToken + 1 }));
  },
  applyAgeGradientDistributionPreset: (distributionPresetId) => {
    set((state) => ({
      ageGradientStops: applyGradientDistributionPreset(
        state.ageGradientStops,
        distributionPresetId,
      ),
      visualLayers: { ...state.visualLayers, age: true },
    }));
  },
  applyRefractoryGradientDistributionPreset: (distributionPresetId) => {
    set((state) => ({
      refractoryGradientStops: applyGradientDistributionPreset(
        state.refractoryGradientStops,
        distributionPresetId,
      ),
      visualLayers: { ...state.visualLayers, refractory: true },
    }));
  },
  addTrailGradientStop: () => {
    set((state) => {
      if (state.trailGradientStops.length >= MAX_AGE_GRADIENT_STOPS) {
        return state;
      }

      const lastStop = state.trailGradientStops.at(-1);

      return {
        trailGradientStops: [
          ...state.trailGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_VOLUME_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  applyTrailGradientDistributionPreset: (distributionPresetId) => {
    set((state) => ({
      trailGradientStops: applyGradientDistributionPreset(
        state.trailGradientStops,
        distributionPresetId,
      ),
      visualLayers: { ...state.visualLayers, trails: true },
    }));
  },
  applyVisualComposition: (compositionId) => {
    const recipe = getVisualCompositionRecipe(compositionId);

    set((state) => ({
      trailOnset: recipe.trailOnset ?? state.trailOnset,
      visualLayers: { ...recipe.visualLayers },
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
  endSeedDesignerPreview: () => {
    set((state) => {
      if (!state.seedDesignerPreviewActive) {
        return state;
      }

      return {
        isPlaying:
          state.seedDesignerPreviewWasPlaying ?? state.isPlaying,
        seedDesignerPreviewActive: false,
        seedDesignerPreviewWasPlaying: null,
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
    notifyInstrumentSnapshotCaptured('3d', 'seed-reroll');
  },
  randomizeSeedValue: () => {
    set({ seedValue: createSeedValue() });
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
  removeRefractoryGradientStop: (index) => {
    set((state) => (
      state.refractoryGradientStops.length <= 2
        ? state
        : {
            refractoryGradientStops:
              state.refractoryGradientStops.filter(
                (_, stopIndex) => stopIndex !== index,
              ),
          }
    ));
  },
  removeTrailGradientStop: (index) => {
    set((state) => (
      state.trailGradientStops.length <= 2
        ? state
        : {
            trailGradientStops: state.trailGradientStops.filter(
              (_, stopIndex) => stopIndex !== index,
            ),
          }
    ));
  },
  selectRulePreset: (preset) => {
    set({
      birth: [...preset.birth],
      neighborhoodId: preset.neighborhoodId,
      stateCount: preset.stateCount,
      survival: [...preset.survival],
    });
  },
  selectSeedPreset: (preset) => {
    set((state) => ({
      seedApplyToken: state.seedApplyToken + 1,
      ...createVolumeSeedPresetPatch(preset, state),
    }));
  },
  selectSeedPresetPreview: (preset) => {
    set((state) => createVolumeSeedPresetPatch(preset, state));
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
  setBirthCounts: (birth) => {
    set((state) => ({
      birth: normalizeVolumeRuleCounts(birth, state.neighborhoodId),
    }));
  },
  setBackgroundColor: (backgroundColor) => {
    set({ backgroundColor });
  },
  setBoundsVisible: (boundsVisible) => {
    set({ boundsVisible });
  },
  setShadowQuality: (shadowQuality) => {
    set({ shadowQuality });
  },
  setGroundEnabled: (groundEnabled) => {
    set({ groundEnabled });
  },
  setGroundLift: (groundLift) => {
    if (!Number.isFinite(groundLift)) return;
    set({ groundLift: clamp(groundLift, MIN_VOLUME_GROUND_LIFT, MAX_VOLUME_GROUND_LIFT) });
  },
  setClayEnabled: (clayEnabled) => {
    set({ clayEnabled });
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
  setCubicResolution: (resolution) => {
    set((state) => {
      const normalizedResolution = normalizeVolumeResolution(resolution);

      if (
        state.gridDimensions.width === normalizedResolution
        && state.gridDimensions.height === normalizedResolution
        && state.gridDimensions.depth === normalizedResolution
      ) {
        return state;
      }

      const gridDimensions = createCubicDimensions(normalizedResolution);
      const seedRegion = reconcileVolumeSeedRegion(
        state.seedRegion,
        state.gridDimensions,
        gridDimensions,
      );

      return {
        gridDimensions,
        seedRegion,
        seedParameters: clampVolumeSeedParameters(
          state.seedPatternId,
          state.seedParameters,
          volumeSeedRegionDimensions(seedRegion, gridDimensions),
        ),
      };
    });
  },
  setFlyCameraAcceleration: (flyCameraAcceleration) => {
    if (!Number.isFinite(flyCameraAcceleration)) return;
    set({
      flyCameraAcceleration: clamp(
        flyCameraAcceleration,
        MIN_FLY_CAMERA_ACCELERATION,
        MAX_FLY_CAMERA_ACCELERATION,
      ),
    });
  },
  setFlyCameraBraking: (flyCameraBraking) => {
    if (!Number.isFinite(flyCameraBraking)) return;
    set({
      flyCameraBraking: clamp(
        flyCameraBraking,
        MIN_FLY_CAMERA_BRAKING,
        MAX_FLY_CAMERA_BRAKING,
      ),
    });
  },
  setFlyCameraSpeed: (flyCameraSpeed) => {
    if (!Number.isFinite(flyCameraSpeed)) return;
    set({
      flyCameraSpeed: clamp(
        flyCameraSpeed,
        MIN_FLY_CAMERA_SPEED,
        MAX_FLY_CAMERA_SPEED,
      ),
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
  setMonoColor: (monoColor) => {
    set({ monoColor });
  },
  setMonoColorEnabled: (monoColorEnabled) => {
    set({ monoColorEnabled });
  },
  setNeighborhoodId: (neighborhoodId) => {
    set({
      neighborhoodId,
      birth: [...DEFAULT_VOLUME_RULES[neighborhoodId].birth],
      stateCount: DEFAULT_VOLUME_RULES[neighborhoodId].stateCount,
      survival: [...DEFAULT_VOLUME_RULES[neighborhoodId].survival],
    });
  },
  setSeedAgeStampMode: (seedAgeStampMode) => {
    set({ seedAgeStampMode });
  },
  setSeedAgeStampRamp: (seedAgeStampRamp) => {
    set({ seedAgeStampRamp: clampSeedAgeStampRamp(seedAgeStampRamp) });
  },
  setSeedInverted: (seedInverted) => {
    set({ seedInverted });
  },
  setSeedInspectionAxis: (seedInspectionAxis) => {
    set({ seedInspectionAxis });
  },
  setSeedInspectionMode: (seedInspectionMode) => {
    set({ seedInspectionMode });
  },
  setSeedInspectionPosition: (seedInspectionPosition) => {
    set({
      seedInspectionPosition: clamp(seedInspectionPosition, 0, 1),
    });
  },
  setSeedLineageStampMode: (seedLineageStampMode) => {
    set({ seedLineageStampMode });
  },
  setSeedParameter: (parameterId, value) => {
    set((state) => ({
      seedApplyToken: state.seedApplyToken + 1,
      seedParameters: clampVolumeSeedParameters(
        state.seedPatternId,
        {
          ...state.seedParameters,
          [parameterId]: value,
        },
        volumeSeedRegionDimensions(
          state.seedRegion,
          state.gridDimensions,
        ),
      ),
    }));
  },
  setSeedParameterPreview: (parameterId, value) => {
    set((state) => ({
      seedParameters: clampVolumeSeedParameters(
        state.seedPatternId,
        {
          ...state.seedParameters,
          [parameterId]: value,
        },
        volumeSeedRegionDimensions(
          state.seedRegion,
          state.gridDimensions,
        ),
      ),
    }));
  },
  setSeedRegion: (seedRegion) => {
    set((state) => createVolumeSeedRegionPatch(
      state,
      seedRegion,
      true,
    ));
  },
  setSeedRegionPreview: (seedRegion) => {
    set((state) => createVolumeSeedRegionPatch(
      state,
      seedRegion,
      false,
    ));
  },
  selectSeedPattern: (seedPatternId) => {
    set((state) => ({
      seedParameters: getDefaultVolumeSeedParameters(
        seedPatternId,
        volumeSeedRegionDimensions(
          state.seedRegion,
          state.gridDimensions,
        ),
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
  setStateCount: (stateCount) => {
    set({ stateCount: normalizeVolumeStateCount(stateCount) });
  },
  setSurvivalCounts: (survival) => {
    set((state) => ({
      survival: normalizeVolumeRuleCounts(survival, state.neighborhoodId),
    }));
  },
  setTrailLength: (trailLength) => {
    set({
      trailLength: clampInteger(
        trailLength,
        1,
        MAX_PHASE_LENGTH_STEPS,
      ),
    });
  },
  setTrailLoop: (trailLoop) => {
    set({ trailLoop });
  },
  setTrailOnset: (trailOnset) => {
    set({ trailOnset });
  },
  setCellSizingEnabled: (cellSizingEnabled) => {
    set({ cellSizingEnabled });
  },
  setCellSizingMode: (layer, mode) => {
    set((state) => ({
      cellSizing: setCellSizingProfileMode(state.cellSizing, layer, mode),
    }));
  },
  setCellSizingProfile: (layer, profile) => {
    set((state) => ({
      cellSizing: setCellSizingProfile(state.cellSizing, layer, profile),
    }));
  },
  setVisualLayerEnabled: (layer, enabled) => {
    set((state) => ({
      visualLayers: { ...state.visualLayers, [layer]: enabled },
    }));
  },
  setVisualLayers: (visualLayers) => {
    set({ visualLayers: { ...visualLayers } });
  },
  setWorldShape: (worldShape) => {
    set((state) => ({
      worldShape,
      wrapVolume: worldShape === 'sphere' ? false : state.wrapVolume,
    }));
  },
  setWrapVolume: (wrapVolume) => {
    set((state) => ({
      wrapVolume: state.worldShape === 'cube' && wrapVolume,
    }));
  },
  stepOnce: () => {
    set((state) => state.isPlaying || state.seedDesignerPreviewActive
      ? state
      : { stepToken: state.stepToken + 1 });
  },
  togglePlaying: () => {
    set((state) => state.seedDesignerPreviewActive
      ? state
      : { isPlaying: !state.isPlaying });
  },
  toggleVisualLayer: (layer) => {
    set((state) => ({
      visualLayers: {
        ...state.visualLayers,
        [layer]: !state.visualLayers[layer],
      },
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
  updateAgeGradientStops: (updater) => {
    set((state) => {
      const ageGradientStops = updater(state.ageGradientStops);

      return ageGradientStops === state.ageGradientStops
        ? state
        : { ageGradientStops: [...ageGradientStops] };
    });
  },
  updateRefractoryGradientStop: (index, nextStop) => {
    set((state) => ({
      refractoryGradientStops: state.refractoryGradientStops.map(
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
  updateRefractoryGradientStops: (updater) => {
    set((state) => {
      const refractoryGradientStops = updater(
        state.refractoryGradientStops,
      );

      return refractoryGradientStops === state.refractoryGradientStops
        ? state
        : { refractoryGradientStops: [...refractoryGradientStops] };
    });
  },
  updateTrailGradientStop: (index, nextStop) => {
    set((state) => ({
      trailGradientStops: state.trailGradientStops.map(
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
  updateTrailGradientStops: (updater) => {
    set((state) => {
      const trailGradientStops = updater(state.trailGradientStops);

      return trailGradientStops === state.trailGradientStops
        ? state
        : { trailGradientStops: [...trailGradientStops] };
    });
  },
}));

function createVolumeSeedPresetPatch(
  preset: VolumeSeedPreset,
  state: VolumeInstrumentState,
) {
  const seedRegion = clampVolumeSeedRegion(
    state.seedRegion,
    state.gridDimensions,
  );
  const regionDimensions = volumeSeedRegionDimensions(
    seedRegion,
    state.gridDimensions,
  );

  return {
    seedParameters: clampVolumeSeedParameters(
      preset.patternId,
      resolveVolumeSeedPresetParameters(
        preset,
        regionDimensions,
      ),
      regionDimensions,
    ),
    seedPatternId: preset.patternId,
    seedRegion,
    seedValue: preset.seedValue ?? createSeedValue(),
  };
}

function createVolumeSeedRegionPatch(
  state: VolumeInstrumentState,
  region: VolumeInstrumentState['seedRegion'],
  appliesSeed: boolean,
) {
  const seedRegion = clampVolumeSeedRegion(
    region,
    state.gridDimensions,
  );
  const regionDimensions = volumeSeedRegionDimensions(
    seedRegion,
    state.gridDimensions,
  );

  return {
    ...(appliesSeed
      ? { seedApplyToken: state.seedApplyToken + 1 }
      : {}),
    seedParameters: clampVolumeSeedParameters(
      state.seedPatternId,
      state.seedParameters,
      regionDimensions,
    ),
    seedRegion,
  };
}

export function applyVolumeInstrumentRandomizerPatch(
  source: InstrumentSessionSnapshotSource,
  createPatch: (
    state: VolumeInstrumentState,
  ) => Partial<VolumeInstrumentState>,
) {
  useVolumeInstrumentStore.setState((state) => createPatch(state));
  notifyInstrumentSnapshotCaptured('3d', source);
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

  return clampInteger(
    resolution,
    MIN_VOLUME_RESOLUTION,
    MAX_VOLUME_RESOLUTION,
  );
}

function normalizeVolumeRuleCounts(
  counts: readonly number[],
  neighborhoodId: VolumeNeighborhoodId,
) {
  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);

  return Array.from(
    new Set(
      counts
        .filter(Number.isFinite)
        .map((count) =>
          clampInteger(count, 0, maxNeighborCount)
        ),
    ),
  ).sort((left, right) => left - right);
}

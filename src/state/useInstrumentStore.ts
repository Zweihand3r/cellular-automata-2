import { create } from 'zustand';
import {
  DEFAULT_CELL_SIZE,
  DEFAULT_GRID_RESOLUTION_MODE,
  DEFAULT_IS_PLAYING,
  DEFAULT_PLANET_ATMOSPHERE_MODE,
  DEFAULT_PLANET_MAP_WIDTH,
  DEFAULT_PLANET_PROJECTION,
  DEFAULT_PLANET_SPIN_RPM,
  DEFAULT_SPEED_STEPS_PER_SECOND,
  DEFAULT_WRAP_GRID,
  MAX_BRUSH_SIZE_CELLS,
  MINIMUM_GRID_CELLS,
  MAX_PLANET_SPIN_RPM,
  MIN_PLANET_SPIN_RPM,
} from '../constants/defaults';
import { DEFAULT_DISPLAY_MODE, type DisplayMode } from '../constants/displayModes';
import { PLANET_ATMOSPHERE_OPTIONS, PLANET_DETAIL_OPTIONS } from '../constants/options';
import {
  DEFAULT_SEED_LINEAGE_STAMP_MODE,
  type SeedAgeStampMode,
  type SeedLineageStampMode,
} from '../constants/seedOptions';
import { DEFAULT_MOORE8_RULE } from '../constants/rulePresets';
import {
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  DEFAULT_MONO_COLOR,
  DEFAULT_SHADING_MODE,
  MAX_AGE_GRADIENT_STOPS,
  MAX_EXPERIMENTAL_GLOW_RADIUS,
  MAX_PHASE_LENGTH_STEPS,
  applyGradientTimingPreset,
  type AgeGradientPreset,
  type AgeGradientStop,
  type DecayGradientPreset,
  type GradientTimingPresetId,
  type ShadingMode,
} from '../constants/visualPresets';
import {
  createLineageLabel,
  DEFAULT_LINEAGES,
  getLineageColor,
  hasMultipleLineages,
  MAX_LINEAGES,
  type Lineage,
} from '../constants/lineages';
import type {
  GridMetrics,
  GridResolutionMode,
  PlanetAtmosphereMode,
  PlanetProjectionMode,
} from '../simulation/engine/engineTypes';
import {
  clampBrushParameters,
  DEFAULT_CUSTOM_BRUSH_SETTINGS,
  getDefaultBrushParameters,
} from '../simulation/brush/brushMasks';
import type { BrushShape } from '../simulation/brush/brushTypes';
import { resolveSeedPresetParameters } from '../simulation/seeding/seedPresets';
import { createSeedValue } from '../simulation/seeding/seedRandom';
import {
  clampSeedParameters,
  DEFAULT_SEED_SETTINGS,
  getDefaultSeedParameters,
  getSeedPattern,
} from '../simulation/seeding/seedPatterns';
import type {
  SeedParameterValue,
  SeedParameterValues,
  SeedPatternId,
  SeedPreset,
  SeedSettings,
} from '../simulation/seeding/seedTypes';
import {
  createCustomMoore8Rule,
  type Moore8Rule,
  toggleRuleCount,
} from '../simulation/rules/moore8Rule';
import {
  DEFAULT_RULE_NEIGHBORHOOD,
  type RuleNeighborCount,
  type RuleNeighborhoodId,
} from '../simulation/rules/ruleNeighborhood';
import {
  createRandomAgeGradient,
} from '../visual/ageGradientRandomizer';
import { createRandomDecayGradient } from '../visual/decayGradientRandomizer';
import { clamp, clampInteger } from '../utilities/numberUtils';
import type { CanvasTransformType } from '../simulation/canvasTransforms';
import type { InstrumentSessionSnapshotSource } from './snapshots/snapshotTypes';

const initialGridMetrics: GridMetrics = {
  columns: 0,
  rows: 0,
  cellSize: DEFAULT_CELL_SIZE,
  autoColumns: 0,
  autoRows: 0,
  maxColumns: 0,
  maxRows: 0,
};
const initialSeedValue = createSeedValue();

const initialAgeVisual = createRandomAgeGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});
const initialDecayVisual = createRandomDecayGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});

export type BrushApplicationMode = 'stroke' | 'continuous';
type InstrumentSnapshotCaptureListener = (
  source: InstrumentSessionSnapshotSource,
) => void;

let snapshotCaptureListener: InstrumentSnapshotCaptureListener | null = null;

export function setInstrumentSnapshotCaptureListener(
  listener: InstrumentSnapshotCaptureListener | null,
) {
  snapshotCaptureListener = listener;
}

function notifySnapshotCaptured(source: InstrumentSessionSnapshotSource) {
  snapshotCaptureListener?.(source);
}

export type InstrumentState = {
  isPlaying: boolean;
  speed: number;
  stepToken: number;
  burstToken: number;
  burstSteps: number;
  seedApplyToken: number;
  clearToken: number;
  canvasTransformToken: number;
  canvasTransformType: CanvasTransformType;
  lineageCleanupToken: number;
  lineageCleanupLineageId: number | null;
  brushEnabled: boolean;
  previewVisible: boolean;
  brushApplicationMode: BrushApplicationMode;
  brushShape: BrushShape;
  brushSize: number;
  brushSizeOverride: number | null;
  customBrushAvailable: boolean;
  customBrushPatternId: SeedPatternId;
  customBrushParameters: SeedParameterValues;
  customBrushSeedValue: string;
  lineages: Lineage[];
  selectedLineageId: number;
  cellSize: number;
  gridResolutionMode: GridResolutionMode;
  manualGridColumns: number;
  manualGridRows: number;
  displayMode: DisplayMode;
  wrapGrid: boolean;
  viewportZoom: number;
  planetAtmosphereMode: PlanetAtmosphereMode;
  planetMapWidth: number;
  planetProjection: PlanetProjectionMode;
  planetSpinRpm: number;
  rule: Moore8Rule;
  ruleNeighborhood: RuleNeighborhoodId;
  gridMetrics: GridMetrics;
  seedPatternId: SeedPatternId;
  seedParameters: SeedParameterValues;
  seedValue: string;
  seedAgeStampMode: SeedAgeStampMode;
  seedLineageStampMode: SeedLineageStampMode;
  seedInverted: boolean;
  seedPreviewWasPlaying: boolean | null;
  seedDesignerPreviewActive: boolean;
  seedDesignerPreviewWasPlaying: boolean | null;
  backgroundColor: string;
  monoColor: string;
  decayAliveColor: string;
  lineageColorEnabled: boolean;
  deathLineagesEnabled: boolean;
  lineageMixAmount: number;
  shadingMode: ShadingMode;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  decayGradientStops: AgeGradientStop[];
  decayLength: number;
  decayLoop: boolean;
  experimentalGlowEnabled: boolean;
  experimentalGlowRadius: number;
  trailAmount: number;
};

export type InstrumentActions = {
  togglePlaying: () => void;
  stepOnce: () => void;
  burst: () => void;
  setBurstSteps: (burstSteps: number) => void;
  applyCurrentSeed: () => void;
  rerollSeed: () => void;
  reseedCanvas: () => void;
  selectSeedPattern: (patternId: SeedPatternId) => void;
  selectSeedPreset: (preset: SeedPreset) => void;
  selectSeedPresetPreview: (preset: SeedPreset) => void;
  setSeedParameter: (id: string, value: SeedParameterValue) => void;
  setSeedParameterPreview: (id: string, value: SeedParameterValue) => void;
  setSeedAgeStampMode: (seedAgeStampMode: SeedAgeStampMode) => void;
  setSeedLineageStampMode: (seedLineageStampMode: SeedLineageStampMode) => void;
  setSeedInverted: (seedInverted: boolean) => void;
  setSeedValue: (seedValue: string) => void;
  randomizeSeedValue: () => void;
  beginSeedParameterPreview: () => void;
  endSeedParameterPreview: () => void;
  beginSeedDesignerPreview: () => void;
  endSeedDesignerPreview: () => void;
  toggleBrush: () => void;
  setBrushApplicationMode: (brushApplicationMode: BrushApplicationMode) => void;
  setBrushShape: (brushShape: BrushShape) => void;
  setPreviewVisible: (previewVisible: boolean) => void;
  setBrushSize: (brushSize: number) => void;
  setBrushSizeOverride: (brushSizeOverride: number | null) => void;
  selectCustomBrushPattern: (patternId: SeedPatternId) => void;
  setCustomBrushParameter: (id: string, value: SeedParameterValue) => void;
  setCustomBrushSeedValue: (seedValue: string) => void;
  rerollCustomBrush: () => void;
  useCustomBrush: () => void;
  createLineage: () => void;
  deleteLineage: (lineageId: number) => void;
  selectLineage: (lineageId: number) => void;
  clearCanvas: () => void;
  invertCanvas: () => void;
  transformCanvas: (transformType: CanvasTransformType) => void;
  setSpeed: (speed: number) => void;
  setCellSize: (cellSize: number) => void;
  setGridResolutionMode: (gridResolutionMode: GridResolutionMode) => void;
  setManualGridColumns: (manualGridColumns: number) => void;
  setManualGridRows: (manualGridRows: number) => void;
  setDisplayMode: (displayMode: DisplayMode) => void;
  setWrapGrid: (wrapGrid: boolean) => void;
  setViewportZoom: (viewportZoom: number) => void;
  setPlanetAtmosphereMode: (planetAtmosphereMode: PlanetAtmosphereMode) => void;
  setPlanetMapWidth: (planetMapWidth: number) => void;
  setPlanetProjection: (planetProjection: PlanetProjectionMode) => void;
  setPlanetSpinRpm: (planetSpinRpm: number) => void;
  setGridMetrics: (gridMetrics: GridMetrics) => void;
  toggleBirthCount: (count: RuleNeighborCount) => void;
  toggleSurvivalCount: (count: RuleNeighborCount) => void;
  selectRulePreset: (rule: Moore8Rule) => void;
  setRuleNeighborhood: (ruleNeighborhood: RuleNeighborhoodId) => void;
  setBackgroundColor: (backgroundColor: string) => void;
  setMonoColor: (monoColor: string) => void;
  setDecayAliveColor: (decayAliveColor: string) => void;
  setLineageColorEnabled: (lineageColorEnabled: boolean) => void;
  setDeathLineagesEnabled: (deathLineagesEnabled: boolean) => void;
  setLineageMixAmount: (lineageMixAmount: number) => void;
  toggleLineageColor: () => void;
  toggleDeathLineages: () => void;
  setShadingMode: (shadingMode: ShadingMode) => void;
  setAgeLoop: (ageLoop: boolean) => void;
  setAgeLength: (ageLength: number) => void;
  setDecayLoop: (decayLoop: boolean) => void;
  setDecayLength: (decayLength: number) => void;
  setExperimentalGlowEnabled: (experimentalGlowEnabled: boolean) => void;
  setExperimentalGlowRadius: (experimentalGlowRadius: number) => void;
  setTrailAmount: (trailAmount: number) => void;
  updateAgeGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  addAgeGradientStop: () => void;
  removeAgeGradientStop: (index: number) => void;
  applyAgeGradientTimingPreset: (timingPresetId: GradientTimingPresetId) => void;
  selectAgeGradientPreset: (preset: AgeGradientPreset) => void;
  updateDecayGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  addDecayGradientStop: () => void;
  removeDecayGradientStop: (index: number) => void;
  applyDecayGradientTimingPreset: (timingPresetId: GradientTimingPresetId) => void;
  selectDecayGradientPreset: (preset: DecayGradientPreset) => void;
};

export type InstrumentStore = InstrumentState & InstrumentActions;

export function selectHasMultipleLineages(
  state: Pick<InstrumentState, 'lineages'>,
) {
  return hasMultipleLineages(state.lineages);
}

export function selectLineageColorsActive(
  state: Pick<InstrumentState, 'lineages' | 'lineageColorEnabled'>,
) {
  return selectHasMultipleLineages(state) && state.lineageColorEnabled;
}

export const useInstrumentStore = create<InstrumentStore>((set, get) => ({
  isPlaying: DEFAULT_IS_PLAYING,
  speed: DEFAULT_SPEED_STEPS_PER_SECOND,
  stepToken: 0,
  burstToken: 0,
  burstSteps: 25,
  seedApplyToken: 0,
  clearToken: 0,
  canvasTransformToken: 0,
  canvasTransformType: 'invert',
  lineageCleanupToken: 0,
  lineageCleanupLineageId: null,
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
  lineages: DEFAULT_LINEAGES.map((lineage) => ({ ...lineage })),
  selectedLineageId: 0,
  cellSize: DEFAULT_CELL_SIZE,
  gridResolutionMode: DEFAULT_GRID_RESOLUTION_MODE,
  manualGridColumns: MINIMUM_GRID_CELLS,
  manualGridRows: MINIMUM_GRID_CELLS,
  displayMode: DEFAULT_DISPLAY_MODE,
  wrapGrid: DEFAULT_WRAP_GRID,
  viewportZoom: 1,
  planetAtmosphereMode: DEFAULT_PLANET_ATMOSPHERE_MODE,
  planetMapWidth: DEFAULT_PLANET_MAP_WIDTH,
  planetProjection: DEFAULT_PLANET_PROJECTION,
  planetSpinRpm: DEFAULT_PLANET_SPIN_RPM,
  rule: DEFAULT_MOORE8_RULE,
  ruleNeighborhood: DEFAULT_RULE_NEIGHBORHOOD,
  gridMetrics: initialGridMetrics,
  seedPatternId: DEFAULT_SEED_SETTINGS.patternId,
  seedParameters: DEFAULT_SEED_SETTINGS.parameters,
  seedValue: initialSeedValue,
  seedAgeStampMode: DEFAULT_SEED_SETTINGS.ageStampMode,
  seedLineageStampMode: DEFAULT_SEED_LINEAGE_STAMP_MODE,
  seedInverted: DEFAULT_SEED_SETTINGS.inverted,
  seedPreviewWasPlaying: null,
  seedDesignerPreviewActive: false,
  seedDesignerPreviewWasPlaying: null,
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
  monoColor: DEFAULT_MONO_COLOR,
  decayAliveColor: initialDecayVisual.decayAliveColor,
  lineageColorEnabled: false,
  deathLineagesEnabled: false,
  lineageMixAmount: 0.7,
  shadingMode: DEFAULT_SHADING_MODE,
  ageGradientStops: initialAgeVisual.ageGradientStops,
  ageLength: initialAgeVisual.ageLength,
  ageLoop: initialAgeVisual.ageLoop,
  decayGradientStops: initialDecayVisual.decayGradientStops,
  decayLength: initialDecayVisual.decayLength,
  decayLoop: initialDecayVisual.decayLoop,
  experimentalGlowEnabled: false,
  experimentalGlowRadius: DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  trailAmount: 0,
  togglePlaying: () => {
    set((state) => {
      if (state.seedDesignerPreviewActive) {
        return state;
      }

      return { isPlaying: !state.isPlaying };
    });
  },
  stepOnce: () => {
    set((state) => {
      if (state.isPlaying || state.seedDesignerPreviewActive) {
        return state;
      }

      return { stepToken: state.stepToken + 1 };
    });
  },
  burst: () => {
    set((state) => {
      if (state.isPlaying || state.seedDesignerPreviewActive) {
        return state;
      }

      return { burstToken: state.burstToken + 1 };
    });
  },
  setBurstSteps: (burstSteps) => {
    set({ burstSteps: clampBurstSteps(burstSteps) });
  },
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
    notifySnapshotCaptured('seed-reroll');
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
      seedValue: getSeedPattern(patternId).stochastic ? createSeedValue() : state.seedValue,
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
  createLineage: () => {
    set((state) => {
      const usedIds = new Set(state.lineages.map((lineage) => lineage.id));
      const nextId = Array.from({ length: MAX_LINEAGES }, (_, id) => id)
        .find((id) => !usedIds.has(id));

      if (nextId === undefined) {
        return state;
      }

      const nextLineage: Lineage = {
        id: nextId,
        label: createLineageLabel(nextId),
        color: getLineageColor(nextId),
      };

      return {
        lineages: [...state.lineages, nextLineage],
        lineageColorEnabled: true,
        selectedLineageId: nextId,
      };
    });
  },
  deleteLineage: (lineageId) => {
    if (lineageId === 0) {
      return;
    }

    set((state) => {
      const lineage = state.lineages.find((candidate) => candidate.id === lineageId);

      if (!lineage) {
        return state;
      }

      const nextLineages = state.lineages.filter((candidate) => candidate.id !== lineageId);

      return {
        lineages: nextLineages,
        lineageColorEnabled: hasMultipleLineages(nextLineages)
          ? state.lineageColorEnabled
          : false,
        deathLineagesEnabled: hasMultipleLineages(nextLineages)
          ? state.deathLineagesEnabled
          : false,
        lineageCleanupLineageId: lineageId,
        lineageCleanupToken: state.lineageCleanupToken + 1,
        selectedLineageId: state.selectedLineageId === lineageId ? 0 : state.selectedLineageId,
      };
    });
  },
  selectLineage: (lineageId) => {
    set((state) => {
      const lineage = state.lineages.find((candidate) => candidate.id === lineageId);

      if (!lineage) {
        return state;
      }

      return { selectedLineageId: lineageId };
    });
  },
  clearCanvas: () => {
    set((state) => ({ clearToken: state.clearToken + 1 }));
  },
  invertCanvas: () => {
    get().transformCanvas('invert');
  },
  transformCanvas: (transformType) => {
    set((state) => ({
      canvasTransformToken: state.canvasTransformToken + 1,
      canvasTransformType: transformType,
    }));
  },
  setSpeed: (speed) => {
    set({ speed });
  },
  setCellSize: (cellSize) => {
    set({ cellSize });
  },
  setGridResolutionMode: (gridResolutionMode) => {
    set({ gridResolutionMode });
  },
  setManualGridColumns: (manualGridColumns) => {
    set((state) => ({
      manualGridColumns: clampManualGridCellCount(
        manualGridColumns,
        state.gridMetrics.autoColumns,
      ),
    }));
  },
  setManualGridRows: (manualGridRows) => {
    set((state) => ({
      manualGridRows: clampManualGridCellCount(
        manualGridRows,
        state.gridMetrics.autoRows,
      ),
    }));
  },
  setDisplayMode: (displayMode) => {
    set({ displayMode });
  },
  setWrapGrid: (wrapGrid) => {
    set({ wrapGrid });
  },
  setViewportZoom: (viewportZoom) => {
    set({ viewportZoom: clampViewportZoom(viewportZoom) });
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
  setGridMetrics: (nextGridMetrics) => {
    set((state) => {
      const { gridMetrics } = state;

      if (
        gridMetrics.columns === nextGridMetrics.columns &&
        gridMetrics.rows === nextGridMetrics.rows &&
        gridMetrics.cellSize === nextGridMetrics.cellSize &&
        gridMetrics.autoColumns === nextGridMetrics.autoColumns &&
        gridMetrics.autoRows === nextGridMetrics.autoRows &&
        gridMetrics.maxColumns === nextGridMetrics.maxColumns &&
        gridMetrics.maxRows === nextGridMetrics.maxRows
      ) {
        return state;
      }

      return {
        gridMetrics: nextGridMetrics,
        seedApplyToken: state.seedApplyToken + 1,
        seedParameters: clampSeedParameters(
          state.seedPatternId,
          state.seedParameters,
          nextGridMetrics,
        ),
      };
    });
  },
  toggleBirthCount: (count) => {
    set((state) => ({
      rule: createCustomMoore8Rule(toggleRuleCount(state.rule.birth, count), state.rule.survival),
    }));
  },
  toggleSurvivalCount: (count) => {
    set((state) => ({
      rule: createCustomMoore8Rule(state.rule.birth, toggleRuleCount(state.rule.survival, count)),
    }));
  },
  selectRulePreset: (rule) => {
    set({ rule });
  },
  setRuleNeighborhood: (ruleNeighborhood) => {
    set({ ruleNeighborhood });
  },
  setBackgroundColor: (backgroundColor) => {
    set({ backgroundColor });
  },
  setMonoColor: (monoColor) => {
    set({ monoColor });
  },
  setDecayAliveColor: (decayAliveColor) => {
    set({ decayAliveColor });
  },
  setLineageColorEnabled: (lineageColorEnabled) => {
    set((state) => ({
      lineageColorEnabled:
        selectHasMultipleLineages(state) && lineageColorEnabled,
    }));
  },
  setDeathLineagesEnabled: (deathLineagesEnabled) => {
    set((state) => ({
      deathLineagesEnabled:
        selectHasMultipleLineages(state) && deathLineagesEnabled,
    }));
  },
  setLineageMixAmount: (lineageMixAmount) => {
    set({ lineageMixAmount: clamp(lineageMixAmount, 0, 1) });
  },
  toggleLineageColor: () => {
    set((state) => ({
      lineageColorEnabled:
        selectHasMultipleLineages(state) && !state.lineageColorEnabled,
    }));
  },
  toggleDeathLineages: () => {
    set((state) => ({
      deathLineagesEnabled:
        selectHasMultipleLineages(state) && !state.deathLineagesEnabled,
    }));
  },
  setShadingMode: (shadingMode) => {
    set({ shadingMode });
  },
  setAgeLoop: (ageLoop) => {
    set({ ageLoop });
  },
  setAgeLength: (ageLength) => {
    set({ ageLength: clampPhaseLength(ageLength) });
  },
  setDecayLoop: (decayLoop) => {
    set({ decayLoop });
  },
  setDecayLength: (decayLength) => {
    set({ decayLength: clampPhaseLength(decayLength) });
  },
  setExperimentalGlowEnabled: (experimentalGlowEnabled) => {
    set({ experimentalGlowEnabled });
  },
  setExperimentalGlowRadius: (experimentalGlowRadius) => {
    set({ experimentalGlowRadius: clampExperimentalGlowRadius(experimentalGlowRadius) });
  },
  setTrailAmount: (trailAmount) => {
    set({ trailAmount: clamp(trailAmount, 0, 1) });
  },
  updateAgeGradientStop: (index, nextStop) => {
    set((state) => ({
      ageGradientStops: state.ageGradientStops.map((stop, stopIndex) =>
        stopIndex === index
          ? {
              ...stop,
              ...nextStop,
              position:
                nextStop.position === undefined
                  ? stop.position
                  : clamp(Math.round(nextStop.position), 0, 100),
            }
          : stop,
      ),
    }));
  },
  addAgeGradientStop: () => {
    set((state) => {
      if (state.ageGradientStops.length >= MAX_AGE_GRADIENT_STOPS) {
        return state;
      }

      const lastStop = state.ageGradientStops[state.ageGradientStops.length - 1];

      return {
        ageGradientStops: [
          ...state.ageGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  removeAgeGradientStop: (index) => {
    set((state) => {
      if (state.ageGradientStops.length <= 2) {
        return state;
      }

      return {
        ageGradientStops: state.ageGradientStops.filter((_, stopIndex) => stopIndex !== index),
      };
    });
  },
  applyAgeGradientTimingPreset: (timingPresetId) => {
    set((state) => ({
      ageGradientStops: applyGradientTimingPreset(
        state.ageGradientStops,
        timingPresetId,
      ),
      shadingMode: 'age',
    }));
  },
  selectAgeGradientPreset: (preset) => {
    set({
      backgroundColor: preset.backgroundColor,
      ageGradientStops: preset.stops.map((stop) => ({ ...stop })),
      ageLength: preset.ageLength,
      ageLoop: preset.ageLoop,
      shadingMode: 'age',
    });
  },
  updateDecayGradientStop: (index, nextStop) => {
    set((state) => ({
      decayGradientStops: state.decayGradientStops.map((stop, stopIndex) =>
        stopIndex === index
          ? {
              ...stop,
              ...nextStop,
              position:
                nextStop.position === undefined
                  ? stop.position
                  : clamp(Math.round(nextStop.position), 0, 100),
            }
          : stop,
      ),
    }));
  },
  addDecayGradientStop: () => {
    set((state) => {
      if (state.decayGradientStops.length >= MAX_AGE_GRADIENT_STOPS) {
        return state;
      }

      const lastStop = state.decayGradientStops[state.decayGradientStops.length - 1];

      return {
        decayGradientStops: [
          ...state.decayGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  removeDecayGradientStop: (index) => {
    set((state) => {
      if (state.decayGradientStops.length <= 2) {
        return state;
      }

      return {
        decayGradientStops: state.decayGradientStops.filter((_, stopIndex) => stopIndex !== index),
      };
    });
  },
  applyDecayGradientTimingPreset: (timingPresetId) => {
    set((state) => ({
      decayGradientStops: applyGradientTimingPreset(
        state.decayGradientStops,
        timingPresetId,
      ),
      shadingMode: 'decay',
    }));
  },
  selectDecayGradientPreset: (preset) => {
    set({
      backgroundColor: preset.backgroundColor,
      decayAliveColor: preset.aliveColor,
      decayGradientStops: preset.stops.map((stop) => ({ ...stop })),
      decayLength: preset.decayLength,
      decayLoop: preset.decayLoop,
      shadingMode: 'decay',
    });
  },
}));

export function applyInstrumentRandomizerPatch(
  source: InstrumentSessionSnapshotSource,
  createPatch: (state: InstrumentState) => Partial<InstrumentState>,
) {
  useInstrumentStore.setState((state) => createPatch(state));
  notifySnapshotCaptured(source);
}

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

function clampPhaseLength(length: number) {
  return clampInteger(length, 1, MAX_PHASE_LENGTH_STEPS);
}

function clampExperimentalGlowRadius(radius: number) {
  return clampInteger(radius, 1, MAX_EXPERIMENTAL_GLOW_RADIUS);
}

function clampBurstSteps(steps: number) {
  return clampInteger(steps, 1, 500);
}

function clampBrushSize(size: number) {
  return clampInteger(size, 1, MAX_BRUSH_SIZE_CELLS);
}

function clampManualGridCellCount(value: number, maxValue: number) {
  const finiteValue = Number.isFinite(value) ? value : MINIMUM_GRID_CELLS;
  const finiteMaxValue = Number.isFinite(maxValue) && maxValue > 0
    ? maxValue
    : Number.POSITIVE_INFINITY;

  return clampInteger(finiteValue, MINIMUM_GRID_CELLS, finiteMaxValue);
}

function clampViewportZoom(zoom: number) {
  return Number.isFinite(zoom) ? clamp(zoom, 1, 24) : 1;
}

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
  return PLANET_ATMOSPHERE_OPTIONS.includes(mode) ? mode : DEFAULT_PLANET_ATMOSPHERE_MODE;
}

function clampPlanetSpinRpm(spinRpm: number) {
  return Number.isFinite(spinRpm)
    ? clamp(spinRpm, MIN_PLANET_SPIN_RPM, MAX_PLANET_SPIN_RPM)
    : DEFAULT_PLANET_SPIN_RPM;
}

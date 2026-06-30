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
import { DEFAULT_RULE, RULE_PRESETS } from '../constants/rulePresets';
import { MAX_RANDOMIZER_SNAPSHOTS } from '../constants/snapshots';
import {
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  DEFAULT_EVENT_GRADIENT_STOPS,
  DEFAULT_MONO_COLOR,
  DEFAULT_SHADING_MODE,
  EVENT_GRADIENT_POSITIONS,
  MAX_AGE_GRADIENT_STOPS,
  MAX_EXPERIMENTAL_GLOW_RADIUS,
  MAX_PHASE_LENGTH_STEPS,
  applyGradientTimingPreset,
  type AgeGradientArchetypeId,
  type AgeGradientPreset,
  type AgeGradientStop,
  type DecayGradientArchetypeId,
  type DecayGradientPreset,
  type GradientTimingPresetId,
  type NeighborCountTarget,
  type NeighborGradientArchetypeId,
  type ShadingMode,
} from '../constants/visualPresets';
import {
  createLineageLabel,
  DEFAULT_LINEAGES,
  getLineageColor,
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
import { createSeedValue } from '../simulation/seeding/seedRandom';
import {
  clampSeedParameters,
  DEFAULT_SEED_SETTINGS,
  getDefaultSeedParameters,
  getSeedPattern,
} from '../simulation/seeding/seedPatterns';
import { SEED_PRESETS } from '../simulation/seeding/seedPresets';
import type {
  SeedParameterValue,
  SeedParameterValues,
  SeedPatternId,
  SeedPreset,
  SeedSettings,
} from '../simulation/seeding/seedTypes';
import {
  createCustomRule,
  type LifeLikeRule,
  type NeighborCount,
  toggleRuleCount,
} from '../simulation/rules/lifeLikeRule';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
  createRandomBackgroundColor,
} from '../visual/ageGradientRandomizer';
import {
  createRandomDecayGradient,
  createRandomDecayGradientStopColors,
} from '../visual/decayGradientRandomizer';
import { createRandomEventGradientStopColors } from '../visual/eventGradientRandomizer';
import {
  createRandomNeighborGradient,
  createRandomNeighborGradientStopColors,
} from '../visual/neighborGradientRandomizer';
import {
  createInstrumentSnapshot,
  createInstrumentSnapshotPatch,
  getInstrumentSnapshotKey,
} from './snapshots/instrumentSnapshot';
import type {
  InstrumentSnapshotItem,
  InstrumentSnapshotSource,
} from './snapshots/snapshotTypes';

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
const initialNeighborVisual = createRandomNeighborGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});
const initialDecayVisual = createRandomDecayGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});

export type RandomizerLockSection = 'seed' | 'visual' | 'rule';

export type RandomizerLocks = Record<RandomizerLockSection, boolean>;
export type BrushApplicationMode = 'stroke' | 'continuous';

export type InstrumentState = {
  isPlaying: boolean;
  speed: number;
  stepToken: number;
  burstToken: number;
  burstSteps: number;
  seedApplyToken: number;
  clearToken: number;
  invertToken: number;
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
  rule: LifeLikeRule;
  gridMetrics: GridMetrics;
  seedPatternId: SeedPatternId;
  seedParameters: SeedParameterValues;
  seedValue: string;
  seedPreviewWasPlaying: boolean | null;
  backgroundColor: string;
  monoColor: string;
  decayAliveColor: string;
  neighborAliveColor: string;
  neighborCountTarget: NeighborCountTarget;
  lineageColorEnabled: boolean;
  lineageMixAmount: number;
  shadingMode: ShadingMode;
  eventGradientStops: AgeGradientStop[];
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  neighborGradientStops: AgeGradientStop[];
  decayGradientStops: AgeGradientStop[];
  decayLength: number;
  decayLoop: boolean;
  experimentalGlowEnabled: boolean;
  experimentalGlowRadius: number;
  trailAmount: number;
  randomizerLocks: RandomizerLocks;
  activeSnapshotId: string | null;
  applySnapshotGrid: boolean;
  snapshotItems: InstrumentSnapshotItem[];
};

export type InstrumentActions = {
  togglePlaying: () => void;
  stepOnce: () => void;
  burst: () => void;
  setBurstSteps: (burstSteps: number) => void;
  randomize: () => void;
  randomizeInstrument: () => void;
  randomizeSeedSection: () => void;
  randomizeVisualSection: () => void;
  randomizeRuleSection: () => void;
  captureSnapshot: (source?: InstrumentSnapshotSource) => void;
  applySnapshot: (snapshotId: string) => void;
  applyPreviousSnapshot: () => void;
  applyNextSnapshot: () => void;
  setApplySnapshotGrid: (applySnapshotGrid: boolean) => void;
  deleteSnapshot: (snapshotId: string) => void;
  clearRandomizerSnapshots: () => void;
  toggleRandomizerLock: (section: RandomizerLockSection) => void;
  applyCurrentSeed: () => void;
  rerollSeed: () => void;
  selectSeedPattern: (patternId: SeedPatternId) => void;
  selectSeedPreset: (preset: SeedPreset) => void;
  setSeedParameter: (id: string, value: SeedParameterValue) => void;
  setSeedValue: (seedValue: string) => void;
  beginSeedParameterPreview: () => void;
  endSeedParameterPreview: () => void;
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
  toggleBirthCount: (count: NeighborCount) => void;
  toggleSurvivalCount: (count: NeighborCount) => void;
  selectRulePreset: (rule: LifeLikeRule) => void;
  setBackgroundColor: (backgroundColor: string) => void;
  setMonoColor: (monoColor: string) => void;
  setDecayAliveColor: (decayAliveColor: string) => void;
  setNeighborAliveColor: (neighborAliveColor: string) => void;
  setNeighborCountTarget: (neighborCountTarget: NeighborCountTarget) => void;
  setLineageColorEnabled: (lineageColorEnabled: boolean) => void;
  setLineageMixAmount: (lineageMixAmount: number) => void;
  toggleLineageColor: () => void;
  setShadingMode: (shadingMode: ShadingMode) => void;
  updateEventGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  randomizeEventGradientStopColors: () => void;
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
  randomizeAgeGradient: (archetype?: AgeGradientArchetypeId) => void;
  randomizeNeighborGradient: (archetype?: NeighborGradientArchetypeId) => void;
  randomizeAgeGradientStopColors: () => void;
  randomizeNeighborGradientStopColors: () => void;
  applyNeighborGradientTimingPreset: (timingPresetId: GradientTimingPresetId) => void;
  updateNeighborGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  addNeighborGradientStop: () => void;
  removeNeighborGradientStop: (index: number) => void;
  updateDecayGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  addDecayGradientStop: () => void;
  removeDecayGradientStop: (index: number) => void;
  applyDecayGradientTimingPreset: (timingPresetId: GradientTimingPresetId) => void;
  selectDecayGradientPreset: (preset: DecayGradientPreset) => void;
  randomizeDecayGradient: (archetype?: DecayGradientArchetypeId) => void;
  randomizeDecayGradientStopColors: () => void;
};

export type InstrumentStore = InstrumentState & InstrumentActions;

export const useInstrumentStore = create<InstrumentStore>((set, get) => ({
  isPlaying: DEFAULT_IS_PLAYING,
  speed: DEFAULT_SPEED_STEPS_PER_SECOND,
  stepToken: 0,
  burstToken: 0,
  burstSteps: 25,
  seedApplyToken: 0,
  clearToken: 0,
  invertToken: 0,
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
  rule: DEFAULT_RULE,
  gridMetrics: initialGridMetrics,
  seedPatternId: DEFAULT_SEED_SETTINGS.patternId,
  seedParameters: DEFAULT_SEED_SETTINGS.parameters,
  seedValue: initialSeedValue,
  seedPreviewWasPlaying: null,
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
  monoColor: DEFAULT_MONO_COLOR,
  decayAliveColor: initialDecayVisual.decayAliveColor,
  neighborAliveColor: DEFAULT_MONO_COLOR,
  neighborCountTarget: 'alive',
  lineageColorEnabled: false,
  lineageMixAmount: 0.7,
  shadingMode: DEFAULT_SHADING_MODE,
  eventGradientStops: DEFAULT_EVENT_GRADIENT_STOPS.map((stop) => ({ ...stop })),
  ageGradientStops: initialAgeVisual.ageGradientStops,
  ageLength: initialAgeVisual.ageLength,
  ageLoop: initialAgeVisual.ageLoop,
  neighborGradientStops: initialNeighborVisual.neighborGradientStops,
  decayGradientStops: initialDecayVisual.decayGradientStops,
  decayLength: initialDecayVisual.decayLength,
  decayLoop: initialDecayVisual.decayLoop,
  experimentalGlowEnabled: false,
  experimentalGlowRadius: DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  trailAmount: 0,
  randomizerLocks: {
    seed: false,
    visual: false,
    rule: false,
  },
  activeSnapshotId: null,
  applySnapshotGrid: true,
  snapshotItems: [],
  togglePlaying: () => {
    set((state) => ({ isPlaying: !state.isPlaying }));
  },
  stepOnce: () => {
    set((state) => {
      if (state.isPlaying) {
        return state;
      }

      return { stepToken: state.stepToken + 1 };
    });
  },
  burst: () => {
    set((state) => {
      if (state.isPlaying) {
        return state;
      }

      return { burstToken: state.burstToken + 1 };
    });
  },
  setBurstSteps: (burstSteps) => {
    set({ burstSteps: clampBurstSteps(burstSteps) });
  },
  randomize: () => {
    get().rerollSeed();
  },
  randomizeInstrument: () => {
    set((state) => ({
      ...createRandomInstrumentPatch(state),
    }));
    get().captureSnapshot('instrument-randomizer');
  },
  randomizeSeedSection: () => {
    set((state) => createRandomSeedPatch(state));
    get().captureSnapshot('seed-randomizer');
  },
  randomizeVisualSection: () => {
    set(() => createRandomVisualPatch());
    get().captureSnapshot('visual-randomizer');
  },
  randomizeRuleSection: () => {
    set(() => createRandomRulePatch());
    get().captureSnapshot('rule-randomizer');
  },
  captureSnapshot: (source = 'manual') => {
    set((state) => addSnapshotItem(state, source));
  },
  applySnapshot: (snapshotId) => {
    set((state) => {
      const item = state.snapshotItems.find((candidate) => candidate.id === snapshotId);

      if (!item) {
        return state;
      }

      return createApplySnapshotPatch(
        item,
        state.seedApplyToken,
        state.gridMetrics,
        state.applySnapshotGrid,
      );
    });
  },
  applyPreviousSnapshot: () => {
    set((state) => {
      const activeIndex = getActiveSnapshotIndex(state);
      const targetIndex = activeIndex === -1 ? 0 : activeIndex + 1;
      const item = state.snapshotItems[targetIndex];

      if (!item) {
        return state;
      }

      return createApplySnapshotPatch(
        item,
        state.seedApplyToken,
        state.gridMetrics,
        state.applySnapshotGrid,
      );
    });
  },
  applyNextSnapshot: () => {
    set((state) => {
      const activeIndex = getActiveSnapshotIndex(state);
      const item = activeIndex > 0 ? state.snapshotItems[activeIndex - 1] : undefined;

      if (!item) {
        return state;
      }

      return createApplySnapshotPatch(
        item,
        state.seedApplyToken,
        state.gridMetrics,
        state.applySnapshotGrid,
      );
    });
  },
  setApplySnapshotGrid: (applySnapshotGrid) => {
    set({ applySnapshotGrid });
  },
  deleteSnapshot: (snapshotId) => {
    set((state) => ({
      activeSnapshotId: state.activeSnapshotId === snapshotId ? null : state.activeSnapshotId,
      snapshotItems: state.snapshotItems.filter((item) => item.id !== snapshotId),
    }));
  },
  clearRandomizerSnapshots: () => {
    set((state) => ({
      activeSnapshotId:
        state.snapshotItems.some(
          (item) => item.id === state.activeSnapshotId && item.source !== 'manual',
        )
          ? null
          : state.activeSnapshotId,
      snapshotItems: state.snapshotItems.filter((item) => item.source === 'manual'),
    }));
  },
  toggleRandomizerLock: (section) => {
    set((state) => ({
      randomizerLocks: {
        ...state.randomizerLocks,
        [section]: !state.randomizerLocks[section],
      },
    }));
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
    get().captureSnapshot('seed-reroll');
  },
  selectSeedPattern: (patternId) => {
    set((state) => ({
      seedPatternId: patternId,
      seedParameters: getDefaultSeedParameters(patternId, state.gridMetrics),
      seedValue: getSeedPattern(patternId).stochastic ? createSeedValue() : state.seedValue,
    }));
  },
  selectSeedPreset: (preset) => {
    const settings = createSeedSettingsFromPreset(preset, get().gridMetrics);

    set((state) => ({
      seedApplyToken: state.seedApplyToken + 1,
      ...createSeedStatePatch(settings),
    }));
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
  setSeedValue: (seedValue) => {
    set({ seedValue });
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
        retired: false,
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

      if (!lineage || lineage.retired) {
        return state;
      }

      const nextLineages = state.lineages.filter((candidate) => candidate.id !== lineageId);

      return {
        lineages: nextLineages,
        lineageColorEnabled: nextLineages.length > 1 ? state.lineageColorEnabled : false,
        lineageCleanupLineageId: lineageId,
        lineageCleanupToken: state.lineageCleanupToken + 1,
        selectedLineageId: state.selectedLineageId === lineageId ? 0 : state.selectedLineageId,
      };
    });
  },
  selectLineage: (lineageId) => {
    set((state) => {
      const lineage = state.lineages.find((candidate) => candidate.id === lineageId);

      if (!lineage || lineage.retired) {
        return state;
      }

      return { selectedLineageId: lineageId };
    });
  },
  clearCanvas: () => {
    set((state) => ({ clearToken: state.clearToken + 1 }));
  },
  invertCanvas: () => {
    set((state) => ({ invertToken: state.invertToken + 1 }));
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
      rule: createCustomRule(toggleRuleCount(state.rule.birth, count), state.rule.survival),
    }));
  },
  toggleSurvivalCount: (count) => {
    set((state) => ({
      rule: createCustomRule(state.rule.birth, toggleRuleCount(state.rule.survival, count)),
    }));
  },
  selectRulePreset: (rule) => {
    set({ rule });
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
  setNeighborAliveColor: (neighborAliveColor) => {
    set({ neighborAliveColor });
  },
  setNeighborCountTarget: (neighborCountTarget) => {
    set({ neighborCountTarget });
  },
  setLineageColorEnabled: (lineageColorEnabled) => {
    set({ lineageColorEnabled });
  },
  setLineageMixAmount: (lineageMixAmount) => {
    set({ lineageMixAmount: Math.min(1, Math.max(0, lineageMixAmount)) });
  },
  toggleLineageColor: () => {
    set((state) => ({ lineageColorEnabled: !state.lineageColorEnabled }));
  },
  setShadingMode: (shadingMode) => {
    set({ shadingMode });
  },
  updateEventGradientStop: (index, nextStop) => {
    set((state) => ({
      eventGradientStops: state.eventGradientStops.map((stop, stopIndex) =>
        stopIndex === index
          ? {
              ...stop,
              color: nextStop.color ?? stop.color,
              position: EVENT_GRADIENT_POSITIONS[stopIndex] ?? stop.position,
            }
          : stop,
      ),
    }));
  },
  randomizeEventGradientStopColors: () => {
    set((state) => ({
      eventGradientStops: createRandomEventGradientStopColors({
        backgroundColor: state.backgroundColor,
      }),
      shadingMode: 'event',
    }));
    get().captureSnapshot('visual-randomizer');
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
    set({ trailAmount: Math.min(1, Math.max(0, trailAmount)) });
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
                  : Math.min(100, Math.max(0, Math.round(nextStop.position))),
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
  randomizeAgeGradient: (archetype) => {
    const visual = createRandomAgeGradient({
      archetype,
      backgroundColor: get().backgroundColor,
    });

    set({
      ageGradientStops: visual.ageGradientStops,
      ageLength: visual.ageLength,
      ageLoop: visual.ageLoop,
      shadingMode: 'age',
    });
    get().captureSnapshot('visual-randomizer');
  },
  randomizeNeighborGradient: (archetype) => {
    const visual = createRandomNeighborGradient({
      archetype,
      backgroundColor: get().backgroundColor,
    });

    set({
      neighborGradientStops: visual.neighborGradientStops,
      shadingMode: 'neighbor-count',
    });
    get().captureSnapshot('visual-randomizer');
  },
  randomizeAgeGradientStopColors: () => {
    set((state) => ({
      ageGradientStops: createRandomAgeGradientStopColors({
        backgroundColor: state.backgroundColor,
        stops: state.ageGradientStops,
      }),
      shadingMode: 'age',
    }));
    get().captureSnapshot('visual-randomizer');
  },
  randomizeNeighborGradientStopColors: () => {
    set((state) => ({
      neighborGradientStops: createRandomNeighborGradientStopColors({
        backgroundColor: state.backgroundColor,
        stops: state.neighborGradientStops,
      }),
      shadingMode: 'neighbor-count',
    }));
    get().captureSnapshot('visual-randomizer');
  },
  applyNeighborGradientTimingPreset: (timingPresetId) => {
    set((state) => ({
      neighborGradientStops: applyGradientTimingPreset(
        state.neighborGradientStops,
        timingPresetId,
      ),
      shadingMode: 'neighbor-count',
    }));
  },
  updateNeighborGradientStop: (index, nextStop) => {
    set((state) => ({
      neighborGradientStops: state.neighborGradientStops.map((stop, stopIndex) =>
        stopIndex === index
          ? {
              ...stop,
              ...nextStop,
              position:
                nextStop.position === undefined
                  ? stop.position
                  : Math.min(100, Math.max(0, Math.round(nextStop.position))),
            }
          : stop,
      ),
    }));
  },
  addNeighborGradientStop: () => {
    set((state) => {
      if (state.neighborGradientStops.length >= MAX_AGE_GRADIENT_STOPS) {
        return state;
      }

      const lastStop = state.neighborGradientStops[state.neighborGradientStops.length - 1];

      return {
        neighborGradientStops: [
          ...state.neighborGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  removeNeighborGradientStop: (index) => {
    set((state) => {
      if (state.neighborGradientStops.length <= 2) {
        return state;
      }

      return {
        neighborGradientStops: state.neighborGradientStops.filter(
          (_, stopIndex) => stopIndex !== index,
        ),
      };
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
                  : Math.min(100, Math.max(0, Math.round(nextStop.position))),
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
  randomizeDecayGradient: (archetype) => {
    const visual = createRandomDecayGradient({
      archetype,
      backgroundColor: get().backgroundColor,
    });

    set({
      decayAliveColor: visual.decayAliveColor,
      decayGradientStops: visual.decayGradientStops,
      decayLength: visual.decayLength,
      decayLoop: visual.decayLoop,
      shadingMode: 'decay',
    });
    get().captureSnapshot('visual-randomizer');
  },
  randomizeDecayGradientStopColors: () => {
    set((state) => ({
      decayGradientStops: createRandomDecayGradientStopColors({
        backgroundColor: state.backgroundColor,
        stops: state.decayGradientStops,
      }),
      shadingMode: 'decay',
    }));
    get().captureSnapshot('visual-randomizer');
  },
}));

function addSnapshotItem(
  state: InstrumentStore,
  source: InstrumentSnapshotSource,
): Partial<InstrumentState> {
  const snapshot = createInstrumentSnapshot(state);
  const snapshotId = createSnapshotId();
  const createdAt = Date.now();

  if (source === 'manual') {
    const snapshotKey = getInstrumentSnapshotKey(snapshot);
    const existingItem = state.snapshotItems.find(
      (item) =>
        item.source === 'manual' &&
        getInstrumentSnapshotKey(item.snapshot) === snapshotKey,
    );

    if (existingItem) {
      return {
        activeSnapshotId: existingItem.id,
        snapshotItems: [
          {
            ...existingItem,
            createdAt,
          },
          ...state.snapshotItems.filter((item) => item.id !== existingItem.id),
        ],
      };
    }
  }

  return {
    activeSnapshotId: snapshotId,
    snapshotItems: trimRandomizerSnapshots([
      {
        id: snapshotId,
        createdAt,
        source,
        snapshot,
      },
      ...state.snapshotItems,
    ]),
  };
}

function createApplySnapshotPatch(
  item: InstrumentSnapshotItem,
  seedApplyToken: number,
  gridMetrics: GridMetrics,
  applySnapshotGrid: boolean,
) {
  return {
    ...createInstrumentSnapshotPatch(item.snapshot, seedApplyToken, {
      applyGrid: applySnapshotGrid,
      gridMetrics,
    }),
    activeSnapshotId: item.id,
  };
}

function getActiveSnapshotIndex(state: InstrumentState) {
  if (!state.activeSnapshotId) {
    return -1;
  }

  return state.snapshotItems.findIndex((item) => item.id === state.activeSnapshotId);
}

function createSnapshotId() {
  return `snapshot-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function trimRandomizerSnapshots(snapshotItems: InstrumentSnapshotItem[]) {
  let randomizerSnapshotCount = 0;

  return snapshotItems.filter((item) => {
    if (item.source === 'manual') {
      return true;
    }

    randomizerSnapshotCount += 1;

    return randomizerSnapshotCount <= MAX_RANDOMIZER_SNAPSHOTS;
  });
}

function createRandomInstrumentPatch(state: InstrumentState): Partial<InstrumentState> {
  const patch: Partial<InstrumentState> = {};
  const { randomizerLocks } = state;

  if (!randomizerLocks.rule) {
    Object.assign(patch, createRandomRulePatch());
  }

  if (!randomizerLocks.seed) {
    Object.assign(patch, createRandomSeedPatch(state));
  }

  if (!randomizerLocks.visual) {
    Object.assign(patch, createRandomVisualPatch());
  }

  return patch;
}

function createRandomRulePatch(): Partial<InstrumentState> {
  return {
    rule: pickRandomRulePreset(),
  };
}

function createRandomSeedPatch(state: InstrumentState): Partial<InstrumentState> {
  const seedPreset = pickRandomSeedPreset();
  const seedSettings = createSeedSettingsFromPreset(seedPreset, state.gridMetrics);

  return {
    seedApplyToken: state.seedApplyToken + 1,
    ...createSeedStatePatch(seedSettings),
  };
}

function createRandomVisualPatch(): Partial<InstrumentState> {
  const backgroundColor = createRandomBackgroundColor();
  const neighborVisual = createRandomNeighborGradient({ backgroundColor });

  if (Math.random() < 0.5) {
    const visual = createRandomDecayGradient({ backgroundColor });

    return {
      backgroundColor,
      decayAliveColor: visual.decayAliveColor,
      decayGradientStops: visual.decayGradientStops,
      decayLength: visual.decayLength,
      decayLoop: visual.decayLoop,
      neighborGradientStops: neighborVisual.neighborGradientStops,
      shadingMode: 'decay',
    };
  }

  const visual = createRandomAgeGradient({ backgroundColor });

  return {
    backgroundColor,
    ageGradientStops: visual.ageGradientStops,
    ageLength: visual.ageLength,
    ageLoop: visual.ageLoop,
    neighborGradientStops: neighborVisual.neighborGradientStops,
    shadingMode: 'age',
  };
}

function pickRandomRulePreset() {
  return RULE_PRESETS[Math.floor(Math.random() * RULE_PRESETS.length)] ?? DEFAULT_RULE;
}

function pickRandomSeedPreset() {
  return SEED_PRESETS[Math.floor(Math.random() * SEED_PRESETS.length)] ?? SEED_PRESETS[0];
}

function createSeedSettingsFromPreset(preset: SeedPreset, gridMetrics: GridMetrics): SeedSettings {
  return {
    patternId: preset.patternId,
    seedValue: preset.seedValue ?? createSeedValue(),
    parameters: clampSeedParameters(preset.patternId, preset.parameters, gridMetrics),
  };
}

function createSeedStatePatch(settings: SeedSettings) {
  return {
    seedPatternId: settings.patternId,
    seedParameters: settings.parameters,
    seedValue: settings.seedValue,
  };
}

function clampPhaseLength(length: number) {
  return Math.min(MAX_PHASE_LENGTH_STEPS, Math.max(1, Math.floor(length)));
}

function clampExperimentalGlowRadius(radius: number) {
  return Math.min(MAX_EXPERIMENTAL_GLOW_RADIUS, Math.max(1, Math.floor(radius)));
}

function clampBurstSteps(steps: number) {
  return Math.min(500, Math.max(1, Math.floor(steps)));
}

function clampBrushSize(size: number) {
  return Math.min(MAX_BRUSH_SIZE_CELLS, Math.max(1, Math.floor(size)));
}

function clampManualGridCellCount(value: number, maxValue: number) {
  const finiteValue = Number.isFinite(value) ? value : MINIMUM_GRID_CELLS;
  const finiteMaxValue = Number.isFinite(maxValue) && maxValue > 0
    ? maxValue
    : Number.POSITIVE_INFINITY;

  return Math.min(
    finiteMaxValue,
    Math.max(MINIMUM_GRID_CELLS, Math.floor(finiteValue)),
  );
}

function clampViewportZoom(zoom: number) {
  return Number.isFinite(zoom) ? Math.min(24, Math.max(1, zoom)) : 1;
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
    ? Math.min(MAX_PLANET_SPIN_RPM, Math.max(MIN_PLANET_SPIN_RPM, spinRpm))
    : DEFAULT_PLANET_SPIN_RPM;
}

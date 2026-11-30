import type { AgeGradientStop } from '../../constants/visualPresets';
import type { CanvasTool } from '../../constants/canvasTools';
import { captureEmbeddedUserPattern } from '../../simulation/patterns/patternCatalog';
import { cloneCellSizingSettings } from '../../constants/cellSizing';
import {
  cloneSurfaceHeights,
} from '../../constants/surface';
import { hasMultipleLineages } from '../../constants/lineages';
import { cloneRegionBComposition } from '../../constants/visualLayers';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import {
  createRuleNeighborhoodMask,
  getRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import {
  getRefractoryStateCount,
  normalizeRuleStateCount,
} from '../../simulation/rules/ruleStateCount';
import {
  cloneRuleSplitSettings,
  getMaximumActiveRuleStateCount,
} from '../../simulation/rules/ruleSplit';
import {
  clampSeedParameters,
} from '../../simulation/seeding/seedPatterns';
import {
  clampSeedRegion,
  createSeedRegionGridMetrics,
} from '../../simulation/seeding/seedRegion';
import { clampInteger } from '../../utilities/numberUtils';
import {
  INSTRUMENT_SNAPSHOT_VERSION,
  type FlatInstrumentSnapshot,
  type FlatInstrumentSnapshotState,
  type InstrumentSnapshotGradientStop,
} from './snapshotTypes';

export type InstrumentSnapshotInput = Omit<
  FlatInstrumentSnapshotState,
  | 'ageGradientStops'
  | 'brushEnabled'
  | 'refractoryGradientStops'
  | 'ruleNeighborhood'
  | 'trailGradientStops'
> & {
  activeCanvasTool: CanvasTool;
  ageGradientStops: AgeGradientStop[];
  cellSize: number;
  refractoryGradientStops: AgeGradientStop[];
  gridMetrics: GridMetrics;
  trailGradientStops: AgeGradientStop[];
};

export function createInstrumentSnapshot(
  state: InstrumentSnapshotInput,
): FlatInstrumentSnapshot {
  const grid = createResolvedSnapshotGrid(state);

  return {
    version: INSTRUMENT_SNAPSHOT_VERSION,
    type: '2d',
    userPatterns: captureEmbeddedUserPattern(state.fixedBrushPattern.patternId),
    ...(grid ? { grid } : {}),
    state: cloneSnapshotState(state),
  };
}

function createResolvedSnapshotGrid(state: InstrumentSnapshotInput) {
  const { columns, rows } = state.gridMetrics;

  if (
    !Number.isFinite(state.cellSize)
    || state.cellSize <= 0
    || !Number.isInteger(columns)
    || columns <= 0
    || !Number.isInteger(rows)
    || rows <= 0
  ) {
    return undefined;
  }

  return {
    cellSize: state.cellSize,
    columns,
    rows,
  };
}

export function createInstrumentSnapshotPatch(
  snapshot: FlatInstrumentSnapshot,
  seedApplyToken: number,
  options: {
    applyGrid?: boolean;
    gridMetrics?: GridMetrics;
  } = {},
) {
  const targetGridMetrics = resolveSnapshotTargetGridMetrics(
    snapshot,
    options,
  );
  const seedRegion = targetGridMetrics
    ? clampSeedRegion(snapshot.state.seedRegion, targetGridMetrics)
    : snapshot.state.seedRegion;

  return {
    ...createInstrumentStatePatch(snapshot.state),
    ...createSnapshotGridPatch(snapshot, options),
    seedRegion,
    seedParameters: targetGridMetrics
      ? clampSeedParameters(
          snapshot.state.seedPatternId,
          snapshot.state.seedParameters,
          createSeedRegionGridMetrics(
            seedRegion,
            targetGridMetrics,
          ),
        )
      : { ...snapshot.state.seedParameters },
    seedApplyToken: seedApplyToken + 1,
  };
}

function cloneSnapshotState(
  state: InstrumentSnapshotInput,
): FlatInstrumentSnapshotState {
  const stateCount = normalizeRuleStateCount(state.rule.stateCount);
  const maximumActiveStateCount = getMaximumActiveRuleStateCount(
    stateCount,
    state.ruleSplit,
  );

  return {
    speed: state.speed,
    burstSteps: state.burstSteps,
    brushEnabled: state.activeCanvasTool === 'brush',
    previewVisible: state.previewVisible,
    brushApplicationMode: state.brushApplicationMode,
    brushStampMode: state.brushStampMode,
    brushAgeStep: clampInteger(state.brushAgeStep, 0, state.ageLength),
    brushTrailStep: clampInteger(state.brushTrailStep, 0, state.trailLength),
    brushRefractoryState: clampInteger(
      state.brushRefractoryState,
      1,
      Math.max(1, getRefractoryStateCount(maximumActiveStateCount)),
    ),
    brushShape: state.brushShape,
    brushSize: state.brushSize,
    customBrushAvailable: state.customBrushAvailable,
    customBrushPatternId: state.customBrushPatternId,
    customBrushParameters: { ...state.customBrushParameters },
    customBrushSeedValue: state.customBrushSeedValue,
    fixedBrushPattern: {
      patternId: state.fixedBrushPattern.patternId,
      transform: { ...state.fixedBrushPattern.transform },
    },
    lineages: state.lineages.map((lineage) => ({ ...lineage })),
    selectedLineageId: state.selectedLineageId,
    displayMode: state.displayMode,
    sceneForm: state.sceneForm,
    cameraNavigation: { ...state.cameraNavigation },
    surfaceHeights: cloneSurfaceHeights(state.surfaceHeights),
    surfaceType: state.surfaceType,
    planetPlain: state.planetPlain,
    surfaceColorMode: state.surfaceColorMode,
    surfaceSmoothness: state.surfaceSmoothness,
    surfaceColorSmoothness: state.surfaceColorSmoothness,
    sceneGroundMode: state.sceneGroundMode,
    scenePlatformThickness: state.scenePlatformThickness,
    scenePlatformPadding: state.scenePlatformPadding,
    sceneShadowQuality: state.sceneShadowQuality,
    sceneNightAmount: state.sceneNightAmount,
    sceneClayEnabled: state.sceneClayEnabled,
    sceneBlackBackground: state.sceneBlackBackground,
    sceneCameraProjection: state.sceneCameraProjection,
    wrapGrid: state.wrapGrid,
    viewportZoom: state.viewportZoom,
    planetAtmosphereMode: state.planetAtmosphereMode,
    planetSpinRpm: state.planetSpinRpm,
    rule: {
      ...state.rule,
      birth: [...state.rule.birth],
      stateCount,
      survival: [...state.rule.survival],
    },
    ruleNeighborhood: getRuleNeighborhoodId(state.ruleNeighborhoodMask),
    ruleNeighborhoodMask: createRuleNeighborhoodMask(
      state.ruleNeighborhoodMask.offsets,
    ),
    rulePresetSource: state.rulePresetSource
      ? { ...state.rulePresetSource }
      : null,
    ruleSplit: cloneRuleSplitSettings(state.ruleSplit),
    ruleSplitTemporarilyEnabled:
      state.ruleSplitTemporarilyEnabled && state.ruleSplit.enabled,
    seedPatternId: state.seedPatternId,
    seedParameters: { ...state.seedParameters },
    seedRegion: { ...state.seedRegion },
    seedValue: state.seedValue,
    seedAgeStampMode: state.seedAgeStampMode,
    seedAgeStampRamp: { ...state.seedAgeStampRamp },
    seedLineageStampMode: state.seedLineageStampMode,
    seedInverted: state.seedInverted,
    backgroundColor: state.backgroundColor,
    cellShape: state.cellShape,
    cellSizing: cloneCellSizingSettings(state.cellSizing),
    cellSizingEnabled: state.cellSizingEnabled,
    monoColor: state.monoColor,
    monoColorEnabled: state.monoColorEnabled,
    lineageColorEnabled: state.lineageColorEnabled,
    deathLineagesEnabled: state.deathLineagesEnabled,
    lineageMixAmount: state.lineageMixAmount,
    visualLayers: { ...state.visualLayers },
    regionBComposition: cloneRegionBComposition(state.regionBComposition),
    trailOnset: state.trailOnset,
    ageGradientStops: encodeGradientStops(state.ageGradientStops),
    ageLength: state.ageLength,
    ageLoop: state.ageLoop,
    trailGradientStops: encodeGradientStops(state.trailGradientStops),
    trailLength: state.trailLength,
    trailLoop: state.trailLoop,
    refractoryGradientStops: encodeGradientStops(
      state.refractoryGradientStops,
    ),
    glowEnabled: state.glowEnabled,
    glowRadius: state.glowRadius,
    persistenceAmount: state.persistenceAmount,
  };
}

function createInstrumentStatePatch(
  state: FlatInstrumentSnapshotState,
) {
  const lineageFeaturesAvailable = hasMultipleLineages(state.lineages);
  const activeCanvasTool: CanvasTool = state.brushEnabled ? 'brush' : 'none';

  return {
    speed: state.speed,
    burstSteps: state.burstSteps,
    activeCanvasTool,
    previewVisible: state.previewVisible,
    brushApplicationMode: state.brushApplicationMode,
    brushStampMode: state.brushStampMode,
    brushAgeStep: state.brushAgeStep,
    brushTrailStep: state.brushTrailStep,
    brushRefractoryState: state.brushRefractoryState,
    brushShape: state.brushShape,
    brushSize: state.brushSize,
    customBrushAvailable: state.customBrushAvailable,
    customBrushPatternId: state.customBrushPatternId,
    customBrushParameters: { ...state.customBrushParameters },
    customBrushSeedValue: state.customBrushSeedValue,
    fixedBrushPattern: {
      patternId: state.fixedBrushPattern.patternId,
      transform: { ...state.fixedBrushPattern.transform },
    },
    lineages: state.lineages.map((lineage) => ({ ...lineage })),
    selectedLineageId: state.selectedLineageId,
    displayMode: state.displayMode,
    sceneForm: state.sceneForm,
    cameraNavigation: { ...state.cameraNavigation },
    surfaceHeights: cloneSurfaceHeights(state.surfaceHeights),
    surfaceType: state.surfaceType,
    planetPlain: state.planetPlain,
    surfaceColorMode: state.surfaceColorMode,
    surfaceSmoothness: state.surfaceSmoothness,
    surfaceColorSmoothness: state.surfaceColorSmoothness,
    sceneGroundMode: state.sceneGroundMode,
    scenePlatformThickness: state.scenePlatformThickness,
    scenePlatformPadding: state.scenePlatformPadding,
    sceneShadowQuality: state.sceneShadowQuality,
    sceneNightAmount: state.sceneNightAmount,
    sceneClayEnabled: state.sceneClayEnabled,
    sceneBlackBackground: state.sceneBlackBackground,
    sceneCameraProjection: state.sceneCameraProjection,
    wrapGrid: state.wrapGrid,
    viewportZoom: state.viewportZoom,
    planetAtmosphereMode: state.planetAtmosphereMode,
    planetSpinRpm: state.planetSpinRpm,
    rule: {
      ...state.rule,
      birth: [...state.rule.birth],
      stateCount: normalizeRuleStateCount(state.rule.stateCount),
      survival: [...state.rule.survival],
    },
    ruleNeighborhoodMask: createRuleNeighborhoodMask(
      state.ruleNeighborhoodMask.offsets,
    ),
    rulePresetSource: state.rulePresetSource
      ? { ...state.rulePresetSource }
      : null,
    ruleSplit: cloneRuleSplitSettings(state.ruleSplit),
    ruleSplitTemporarilyEnabled:
      state.ruleSplitTemporarilyEnabled && state.ruleSplit.enabled,
    seedModeId: state.seedPatternId,
    lineageEncoding: 'indexed' as const,
    seedPatternId: state.seedPatternId,
    seedParameters: { ...state.seedParameters },
    seedRegion: { ...state.seedRegion },
    seedValue: state.seedValue,
    seedAgeStampMode: state.seedAgeStampMode,
    seedAgeStampRamp: { ...state.seedAgeStampRamp },
    seedLineageStampMode: state.seedLineageStampMode,
    seedInverted: state.seedInverted,
    backgroundColor: state.backgroundColor,
    cellShape: state.cellShape,
    cellSizing: cloneCellSizingSettings(state.cellSizing),
    cellSizingEnabled: state.cellSizingEnabled,
    monoColor: state.monoColor,
    monoColorEnabled: state.monoColorEnabled,
    lineageColorEnabled:
      lineageFeaturesAvailable && state.lineageColorEnabled,
    deathLineagesEnabled:
      lineageFeaturesAvailable && state.deathLineagesEnabled,
    lineageMixAmount: state.lineageMixAmount,
    visualLayers: { ...state.visualLayers },
    regionBComposition: cloneRegionBComposition(state.regionBComposition),
    trailOnset: state.trailOnset,
    ageGradientStops: decodeGradientStops(state.ageGradientStops),
    ageLength: state.ageLength,
    ageLoop: state.ageLoop,
    trailGradientStops: decodeGradientStops(state.trailGradientStops),
    trailLength: state.trailLength,
    trailLoop: state.trailLoop,
    refractoryGradientStops: decodeGradientStops(
      state.refractoryGradientStops,
    ),
    glowEnabled: state.glowEnabled,
    glowRadius: state.glowRadius,
    persistenceAmount: state.persistenceAmount,
  };
}

function createSnapshotGridPatch(
  snapshot: FlatInstrumentSnapshot,
  options: {
    applyGrid?: boolean;
    gridMetrics?: GridMetrics;
  },
) {
  if (!options.applyGrid || !snapshot.grid) {
    return {};
  }

  const maximumColumns = options.gridMetrics?.maxColumns;
  const maximumRows = options.gridMetrics?.maxRows;
  if ((maximumColumns && snapshot.grid.columns > maximumColumns)
    || (maximumRows && snapshot.grid.rows > maximumRows)) {
    throw new Error('The snapshot grid exceeds this device’s supported resolution.');
  }

  const { cellSize, columns, rows } = snapshot.grid;

  return {
    cellSize,
    gridResolutionMode: 'manual' as const,
    manualGridColumns: columns,
    manualGridRows: rows,
    // Seed settings already use the restored dimensions; the engine must not reconcile them from the old grid.
    ...(options.gridMetrics ? {
      gridMetrics: { ...options.gridMetrics, cellSize, columns, rows },
    } : {}),
  };
}

function resolveSnapshotTargetGridMetrics(
  snapshot: FlatInstrumentSnapshot,
  options: {
    applyGrid?: boolean;
    gridMetrics?: GridMetrics;
  },
) {
  if (!options.applyGrid || !snapshot.grid) {
    return options.gridMetrics;
  }

  return {
    autoColumns: snapshot.grid.columns,
    autoRows: snapshot.grid.rows,
    cellSize: snapshot.grid.cellSize,
    columns: snapshot.grid.columns,
    maxColumns: snapshot.grid.columns,
    maxRows: snapshot.grid.rows,
    rows: snapshot.grid.rows,
  };
}

function encodeGradientStops(
  stops: AgeGradientStop[],
): InstrumentSnapshotGradientStop[] {
  return stops.map((stop) => [stop.color, stop.position]);
}

function decodeGradientStops(
  stops: InstrumentSnapshotGradientStop[],
): AgeGradientStop[] {
  return stops.map(([color, position]) => ({ color, position }));
}

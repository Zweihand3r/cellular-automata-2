import type { AgeGradientStop } from '../../constants/visualPresets';
import { hasMultipleLineages } from '../../constants/lineages';
import { CELL_SIZE_OPTIONS } from '../../constants/options';
import {
  DEFAULT_SEED_AGE_STAMP_MODE,
  DEFAULT_SEED_LINEAGE_STAMP_MODE,
} from '../../constants/seedOptions';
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
  | 'decayGradientStops'
  | 'refractoryGradientStops'
  | 'ruleNeighborhood'
> & {
  ageGradientStops: AgeGradientStop[];
  cellSize: number;
  decayGradientStops: AgeGradientStop[];
  refractoryGradientStops: AgeGradientStop[];
  gridMetrics: GridMetrics;
};

export function createInstrumentSnapshot(
  state: InstrumentSnapshotInput,
): FlatInstrumentSnapshot {
  const grid = createResolvedSnapshotGrid(state);

  return {
    version: INSTRUMENT_SNAPSHOT_VERSION,
    type: '2d',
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

  return {
    speed: state.speed,
    burstSteps: state.burstSteps,
    brushEnabled: state.brushEnabled,
    previewVisible: state.previewVisible,
    brushApplicationMode: state.brushApplicationMode,
    brushStampMode: state.brushStampMode,
    brushAgeStep: clampInteger(state.brushAgeStep, 0, state.ageLength),
    brushDecayStep: clampInteger(state.brushDecayStep, 0, state.decayLength),
    brushRefractoryState: clampInteger(
      state.brushRefractoryState,
      1,
      Math.max(1, getRefractoryStateCount(stateCount)),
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
    wrapGrid: state.wrapGrid,
    viewportZoom: state.viewportZoom,
    planetAtmosphereMode: state.planetAtmosphereMode,
    planetMapWidth: state.planetMapWidth,
    planetProjection: state.planetProjection,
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
    seedPatternId: state.seedPatternId,
    seedParameters: { ...state.seedParameters },
    seedRegion: { ...state.seedRegion },
    seedValue: state.seedValue,
    seedAgeStampMode: state.seedAgeStampMode ?? DEFAULT_SEED_AGE_STAMP_MODE,
    seedLineageStampMode:
      state.seedLineageStampMode ?? DEFAULT_SEED_LINEAGE_STAMP_MODE,
    seedInverted: state.seedInverted ?? false,
    backgroundColor: state.backgroundColor,
    monoColor: state.monoColor,
    decayAliveColor: state.decayAliveColor,
    lineageColorEnabled: state.lineageColorEnabled,
    deathLineagesEnabled: state.deathLineagesEnabled,
    lineageMixAmount: state.lineageMixAmount,
    shadingMode: state.shadingMode,
    ageGradientStops: encodeGradientStops(state.ageGradientStops),
    ageLength: state.ageLength,
    ageLoop: state.ageLoop,
    decayGradientStops: encodeGradientStops(state.decayGradientStops),
    decayLength: state.decayLength,
    decayLoop: state.decayLoop,
    refractoryAliveColor: state.refractoryAliveColor,
    refractoryGradientStops: encodeGradientStops(
      state.refractoryGradientStops,
    ),
    experimentalGlowEnabled: state.experimentalGlowEnabled,
    experimentalGlowRadius: state.experimentalGlowRadius,
    trailAmount: state.trailAmount,
  };
}

function createInstrumentStatePatch(
  state: FlatInstrumentSnapshotState,
) {
  const lineageFeaturesAvailable = hasMultipleLineages(state.lineages);

  return {
    speed: state.speed,
    burstSteps: state.burstSteps,
    brushEnabled: state.brushEnabled,
    previewVisible: state.previewVisible,
    brushApplicationMode: state.brushApplicationMode,
    brushStampMode: state.brushStampMode,
    brushAgeStep: state.brushAgeStep,
    brushDecayStep: state.brushDecayStep,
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
    wrapGrid: state.wrapGrid,
    viewportZoom: state.viewportZoom,
    planetAtmosphereMode: state.planetAtmosphereMode,
    planetMapWidth: state.planetMapWidth,
    planetProjection: state.planetProjection,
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
    seedModeId: state.seedPatternId,
    lineageEncoding: 'indexed' as const,
    seedPatternId: state.seedPatternId,
    seedParameters: { ...state.seedParameters },
    seedRegion: { ...state.seedRegion },
    seedValue: state.seedValue,
    seedAgeStampMode: state.seedAgeStampMode ?? DEFAULT_SEED_AGE_STAMP_MODE,
    seedLineageStampMode:
      state.seedLineageStampMode ?? DEFAULT_SEED_LINEAGE_STAMP_MODE,
    seedInverted: state.seedInverted ?? false,
    backgroundColor: state.backgroundColor,
    monoColor: state.monoColor,
    decayAliveColor: state.decayAliveColor,
    lineageColorEnabled:
      lineageFeaturesAvailable && state.lineageColorEnabled,
    deathLineagesEnabled:
      lineageFeaturesAvailable && (state.deathLineagesEnabled ?? false),
    lineageMixAmount: state.lineageMixAmount,
    shadingMode: state.shadingMode,
    ageGradientStops: decodeGradientStops(state.ageGradientStops),
    ageLength: state.ageLength,
    ageLoop: state.ageLoop,
    decayGradientStops: decodeGradientStops(state.decayGradientStops),
    decayLength: state.decayLength,
    decayLoop: state.decayLoop,
    refractoryAliveColor: state.refractoryAliveColor,
    refractoryGradientStops: decodeGradientStops(
      state.refractoryGradientStops,
    ),
    experimentalGlowEnabled: state.experimentalGlowEnabled,
    experimentalGlowRadius: state.experimentalGlowRadius,
    trailAmount: state.trailAmount,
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

  const cellSize = selectSnapshotCellSize(snapshot.grid, options.gridMetrics);

  return {
    cellSize,
    gridResolutionMode: 'manual' as const,
    manualGridColumns: snapshot.grid.columns,
    manualGridRows: snapshot.grid.rows,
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

function selectSnapshotCellSize(
  grid: NonNullable<FlatInstrumentSnapshot['grid']>,
  gridMetrics?: GridMetrics,
) {
  const snapshotCellSize = normalizeCellSize(grid.cellSize);

  if (!gridMetrics || canSupportGrid(grid, snapshotCellSize, gridMetrics)) {
    return snapshotCellSize;
  }

  const supportedCellSize = [...CELL_SIZE_OPTIONS]
    .sort((left, right) => right - left)
    .find((cellSize) => canSupportGrid(grid, cellSize, gridMetrics));

  return supportedCellSize ?? CELL_SIZE_OPTIONS[0] ?? 1;
}

function normalizeCellSize(cellSize: number) {
  return CELL_SIZE_OPTIONS.includes(cellSize)
    ? cellSize
    : CELL_SIZE_OPTIONS.reduce((closestOption, option) =>
        Math.abs(option - cellSize) < Math.abs(closestOption - cellSize)
          ? option
          : closestOption,
      );
}

function canSupportGrid(
  grid: NonNullable<FlatInstrumentSnapshot['grid']>,
  cellSize: number,
  gridMetrics: GridMetrics,
) {
  const estimatedAutoColumns = estimateAutoCellCount(gridMetrics.maxColumns, cellSize);
  const estimatedAutoRows = estimateAutoCellCount(gridMetrics.maxRows, cellSize);

  return grid.columns <= estimatedAutoColumns && grid.rows <= estimatedAutoRows;
}

function estimateAutoCellCount(maxCellCount: number, cellSize: number) {
  if (!Number.isFinite(maxCellCount) || maxCellCount <= 0) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.max(1, Math.ceil(maxCellCount / cellSize));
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

import { CELL_SIZE_OPTIONS } from '../../constants/options';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import {
  INSTRUMENT_SNAPSHOT_VERSION,
  type InstrumentSnapshot,
  type InstrumentSnapshotState,
} from './snapshotTypes';

export type InstrumentSnapshotInput = InstrumentSnapshotState & {
  gridMetrics: GridMetrics;
};

export function createInstrumentSnapshot(
  state: InstrumentSnapshotInput,
): InstrumentSnapshot {
  return {
    version: INSTRUMENT_SNAPSHOT_VERSION,
    grid: {
      cellSize: state.cellSize,
      columns: state.gridMetrics.columns,
      rows: state.gridMetrics.rows,
    },
    state: cloneSnapshotState(state),
  };
}

export function createInstrumentSnapshotPatch(
  snapshot: InstrumentSnapshot,
  seedApplyToken: number,
  options: {
    applyGrid?: boolean;
    gridMetrics?: GridMetrics;
  } = {},
) {
  const statePatch = options.applyGrid
    ? cloneSnapshotState(snapshot.state)
    : cloneSnapshotStateWithoutGridSettings(snapshot.state);

  return {
    ...statePatch,
    ...createSnapshotGridPatch(snapshot, options),
    seedApplyToken: seedApplyToken + 1,
  };
}

export function getInstrumentSnapshotKey(snapshot: InstrumentSnapshot) {
  return JSON.stringify(snapshot);
}

function cloneSnapshotState(state: InstrumentSnapshotState): InstrumentSnapshotState {
  return {
    speed: state.speed,
    burstSteps: state.burstSteps,
    brushEnabled: state.brushEnabled,
    previewVisible: state.previewVisible,
    brushApplicationMode: state.brushApplicationMode,
    brushShape: state.brushShape,
    brushSize: state.brushSize,
    customBrushAvailable: state.customBrushAvailable,
    customBrushPatternId: state.customBrushPatternId,
    customBrushParameters: { ...state.customBrushParameters },
    customBrushSeedValue: state.customBrushSeedValue,
    lineages: state.lineages.map((lineage) => ({ ...lineage })),
    selectedLineageId: state.selectedLineageId,
    cellSize: state.cellSize,
    gridResolutionMode: state.gridResolutionMode,
    manualGridColumns: state.manualGridColumns,
    manualGridRows: state.manualGridRows,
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
      survival: [...state.rule.survival],
    },
    seedPatternId: state.seedPatternId,
    seedParameters: { ...state.seedParameters },
    seedValue: state.seedValue,
    backgroundColor: state.backgroundColor,
    monoColor: state.monoColor,
    decayAliveColor: state.decayAliveColor,
    neighborAliveColor: state.neighborAliveColor,
    neighborCountTarget: state.neighborCountTarget,
    lineageColorEnabled: state.lineageColorEnabled,
    lineageMixAmount: state.lineageMixAmount,
    shadingMode: state.shadingMode,
    eventGradientStops: state.eventGradientStops.map((stop) => ({ ...stop })),
    ageGradientStops: state.ageGradientStops.map((stop) => ({ ...stop })),
    ageLength: state.ageLength,
    ageLoop: state.ageLoop,
    neighborGradientStops: state.neighborGradientStops.map((stop) => ({ ...stop })),
    decayGradientStops: state.decayGradientStops.map((stop) => ({ ...stop })),
    decayLength: state.decayLength,
    decayLoop: state.decayLoop,
    experimentalGlowEnabled: state.experimentalGlowEnabled,
    experimentalGlowRadius: state.experimentalGlowRadius,
    trailAmount: state.trailAmount,
    randomizerLocks: { ...state.randomizerLocks },
  };
}

function cloneSnapshotStateWithoutGridSettings(
  state: InstrumentSnapshotState,
): Partial<InstrumentSnapshotState> {
  const statePatch: Partial<InstrumentSnapshotState> = cloneSnapshotState(state);

  delete statePatch.cellSize;
  delete statePatch.gridResolutionMode;
  delete statePatch.manualGridColumns;
  delete statePatch.manualGridRows;

  return statePatch;
}

function createSnapshotGridPatch(
  snapshot: InstrumentSnapshot,
  options: {
    applyGrid?: boolean;
    gridMetrics?: GridMetrics;
  },
): Partial<InstrumentSnapshotState> {
  if (!options.applyGrid || !snapshot.grid) {
    return {};
  }

  const cellSize = selectSnapshotCellSize(snapshot.grid, options.gridMetrics);

  return {
    cellSize,
    gridResolutionMode: 'manual',
    manualGridColumns: snapshot.grid.columns,
    manualGridRows: snapshot.grid.rows,
  };
}

function selectSnapshotCellSize(
  grid: NonNullable<InstrumentSnapshot['grid']>,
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
  grid: NonNullable<InstrumentSnapshot['grid']>,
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

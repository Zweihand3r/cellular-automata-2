import {
  DEFAULT_CELL_SIZE,
  DEFAULT_GRID_RESOLUTION_MODE,
  DEFAULT_WRAP_GRID,
  MINIMUM_GRID_CELLS,
} from '../../constants/defaults';
import { MAX_CELL_SIZE, MIN_CELL_SIZE } from '../../constants/options';
import { MAX_GRID_DIMENSION } from '../../constants/grid';
import type { GridMetrics } from '../../simulation/engine/engineTypes';
import { clampFixedPatternPlacement } from '../../simulation/patterns/fixedPattern';
import { clampSeedParameters } from '../../simulation/seeding/seedPatterns';
import {
  createSeedRegionGridMetrics,
  reconcileSeedRegion,
} from '../../simulation/seeding/seedRegion';
import { resolveConfiguredSeedLineageEncoding } from '../../simulation/seeding/seedLineages';
import { clamp, clampInteger } from '../../utilities/numberUtils';
import type {
  GridSlice,
  InstrumentSliceCreator,
} from './instrumentTypes';

const initialGridMetrics: GridMetrics = {
  columns: 0,
  rows: 0,
  cellSize: DEFAULT_CELL_SIZE,
  autoColumns: 0,
  autoRows: 0,
  maxColumns: 0,
  maxRows: 0,
  viewportWidth: 0,
  viewportHeight: 0,
};

export const createGridSlice: InstrumentSliceCreator<GridSlice> = (set) => ({
  cellSize: DEFAULT_CELL_SIZE,
  gridResolutionMode: DEFAULT_GRID_RESOLUTION_MODE,
  manualGridColumns: MINIMUM_GRID_CELLS,
  manualGridRows: MINIMUM_GRID_CELLS,
  wrapGrid: DEFAULT_WRAP_GRID,
  viewportZoom: 1,
  gridMetrics: initialGridMetrics,
  setCellSize: (cellSize) => {
    set({ cellSize: clampInteger(cellSize, MIN_CELL_SIZE, MAX_CELL_SIZE) });
  },
  setGridResolutionMode: (gridResolutionMode) => {
    set((state) => {
      if (state.gridResolutionMode === gridResolutionMode) return state;
      return {
        gridResolutionMode,
        ...(gridResolutionMode === 'manual' ? {
          manualGridColumns: state.gridMetrics.columns || state.manualGridColumns,
          manualGridRows: state.gridMetrics.rows || state.manualGridRows,
        } : {}),
      };
    });
  },
  setGridDimensions: (columns, rows) => {
    set((state) => ({
      gridResolutionMode: 'manual',
      manualGridColumns: clampManualGridCellCount(columns, state.gridMetrics.maxColumns),
      manualGridRows: clampManualGridCellCount(rows, state.gridMetrics.maxRows),
    }));
  },
  setManualGridColumns: (manualGridColumns) => {
    set((state) => ({
      manualGridColumns: clampManualGridCellCount(
        manualGridColumns,
        state.gridMetrics.maxColumns,
      ),
    }));
  },
  setManualGridRows: (manualGridRows) => {
    set((state) => ({
      manualGridRows: clampManualGridCellCount(
        manualGridRows,
        state.gridMetrics.maxRows,
      ),
    }));
  },
  setWrapGrid: (wrapGrid) => {
    set({ wrapGrid });
  },
  setViewportZoom: (viewportZoom) => {
    set({ viewportZoom: clampViewportZoom(viewportZoom) });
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
        gridMetrics.maxRows === nextGridMetrics.maxRows &&
        gridMetrics.viewportWidth === nextGridMetrics.viewportWidth &&
        gridMetrics.viewportHeight === nextGridMetrics.viewportHeight
      ) {
        return state;
      }

      const dimensionsChanged = gridMetrics.columns !== nextGridMetrics.columns
        || gridMetrics.rows !== nextGridMetrics.rows;
      if (!dimensionsChanged) return { gridMetrics: nextGridMetrics };

      const appliesSeed = !state.seedDesignerPreviewActive;
      const nextLineageEncoding = appliesSeed
        ? resolveConfiguredSeedLineageEncoding({
            imageAvailable: Boolean(state.imageSeedAsset),
            imageInterpretation: state.imageSeedInterpretation,
            modeId: state.seedModeId,
          })
        : null;
      const seedRegion = reconcileSeedRegion(
        state.seedRegion,
        gridMetrics,
        nextGridMetrics,
      );

      return {
        fixedSeedPattern: clampFixedPatternPlacement(
          state.fixedSeedPattern,
          nextGridMetrics.columns,
          nextGridMetrics.rows,
        ),
        gridMetrics: nextGridMetrics,
        lineageEncoding: nextLineageEncoding ?? state.lineageEncoding,
        seedApplyToken: appliesSeed ? state.seedApplyToken + 1 : state.seedApplyToken,
        seedRegion,
        seedParameters: clampSeedParameters(
          state.seedPatternId,
          state.seedParameters,
          createSeedRegionGridMetrics(
            seedRegion,
            nextGridMetrics,
          ),
        ),
      };
    });
  },
});

function clampManualGridCellCount(value: number, maxValue: number) {
  const finiteValue = Number.isFinite(value) ? value : MINIMUM_GRID_CELLS;
  const finiteMaxValue = Number.isFinite(maxValue) && maxValue > 0
    ? maxValue
    : MAX_GRID_DIMENSION;

  return clampInteger(finiteValue, MINIMUM_GRID_CELLS, finiteMaxValue);
}

function clampViewportZoom(zoom: number) {
  return Number.isFinite(zoom) ? clamp(zoom, 1, 24) : 1;
}

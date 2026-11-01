import { MINIMUM_GRID_CELLS } from '../../../../constants/defaults';
import type { DisplayMode } from '../../../../constants/displayModes';
import {
  MAX_GRID_DIMENSION,
  PLANET_GRID_PRESETS,
  SQUARE_GRID_PRESETS,
  VIEWPORT_GRID_CELL_SIZES,
} from '../../../../constants/grid';
import type { SceneForm } from '../../../../constants/scene';
import type { GridMetrics } from '../../../../simulation/engine/engineTypes';
import { clampInteger } from '../../../../utilities/numberUtils';

export function getFittedCellSize(
  { viewportWidth = 0, viewportHeight = 0 }: GridMetrics,
  columns: number,
  rows: number,
) {
  if (viewportWidth <= 0 || viewportHeight <= 0 || columns <= 0 || rows <= 0) return null;
  return Math.min(viewportWidth / columns, viewportHeight / rows);
}

export function formatCellPixels(pixels: number) {
  return `${Number(pixels.toFixed(1))}px`;
}

export function getViewportGridPreset(metrics: GridMetrics, targetCellPixels: number) {
  const { viewportWidth = 0, viewportHeight = 0 } = metrics;
  if (viewportWidth <= 0 || viewportHeight <= 0) return null;

  const maxColumns = Math.min(metrics.maxColumns || MAX_GRID_DIMENSION, MAX_GRID_DIMENSION);
  const maxRows = Math.min(metrics.maxRows || MAX_GRID_DIMENSION, MAX_GRID_DIMENSION);
  const minimumCellPixels = Math.max(viewportWidth / maxColumns, viewportHeight / maxRows);
  const maximumCellPixels = Math.min(
    viewportWidth / MINIMUM_GRID_CELLS,
    viewportHeight / MINIMUM_GRID_CELLS,
  );
  // Adjust both axes together to retain the viewport aspect when a grid limit binds.
  const cellPixels = Math.max(minimumCellPixels, Math.min(targetCellPixels, maximumCellPixels));
  const columns = clampInteger(viewportWidth / cellPixels, MINIMUM_GRID_CELLS, maxColumns);
  const rows = clampInteger(viewportHeight / cellPixels, MINIMUM_GRID_CELLS, maxRows);
  const fittedCellPixels = Math.min(viewportWidth / columns, viewportHeight / rows);

  return {
    value: targetCellPixels,
    label: `${columns} × ${rows}`,
    columns,
    rows,
    cellPixels: fittedCellPixels,
  };
}

export function getViewportGridPresets(metrics: GridMetrics) {
  const presets = VIEWPORT_GRID_CELL_SIZES.flatMap((size) => {
    const preset = getViewportGridPreset(metrics, size);
    return preset ? [preset] : [];
  });
  return presets.filter((preset, index) => presets.findIndex((other) => (
    other.columns === preset.columns && other.rows === preset.rows
  )) === index).sort((a, b) => a.columns - b.columns || a.rows - b.rows);
}

export function getGridResolutionPresets(
  metrics: GridMetrics,
  displayMode: DisplayMode,
  sceneForm: SceneForm,
) {
  const presets = displayMode === 'flat'
    ? getViewportGridPresets(metrics)
    : sceneForm === 'planet' ? PLANET_GRID_PRESETS : SQUARE_GRID_PRESETS;

  return presets.filter((preset) => (
    preset.columns <= (metrics.maxColumns || MAX_GRID_DIMENSION)
    && preset.rows <= (metrics.maxRows || MAX_GRID_DIMENSION)
  ));
}

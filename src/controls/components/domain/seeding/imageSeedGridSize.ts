import { MINIMUM_GRID_CELLS } from '../../../../constants/defaults';
import { MAX_GRID_DIMENSION } from '../../../../constants/grid';
import type { GridMetrics } from '../../../../simulation/engine/engineTypes';
import { clampInteger } from '../../../../utilities/numberUtils';

export function getImageSeedGridSize(metrics: GridMetrics, width: number, height: number) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;

  const maxColumns = Math.min(metrics.maxColumns || MAX_GRID_DIMENSION, MAX_GRID_DIMENSION);
  const maxRows = Math.min(metrics.maxRows || MAX_GRID_DIMENSION, MAX_GRID_DIMENSION);
  const minimumScale = Math.max(MINIMUM_GRID_CELLS / width, MINIMUM_GRID_CELLS / height);
  const maximumScale = Math.min(maxColumns / width, maxRows / height);
  const scale = Math.min(maximumScale, Math.max(1, minimumScale));

  // Uniform scaling preserves aspect unless an extreme ratio also hits the minimum dimension.
  return {
    columns: clampInteger(Math.round(width * scale), MINIMUM_GRID_CELLS, maxColumns),
    rows: clampInteger(Math.round(height * scale), MINIMUM_GRID_CELLS, maxRows),
  };
}

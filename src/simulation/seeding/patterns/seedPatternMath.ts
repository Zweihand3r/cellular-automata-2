import type { GridMetrics } from '../../engine/engineTypes';
import type { SeedParameter, SeedParameterValues } from '../seedTypes';

export function numberParameter(
  id: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
  step = 1,
  unit?: string,
): SeedParameter {
  return {
    type: 'number',
    id,
    label,
    defaultValue: Math.round(defaultValue),
    min: Math.round(min),
    max: Math.max(Math.round(min), Math.round(max)),
    step,
    unit,
  };
}

export function numberValue(parameters: SeedParameterValues, id: string) {
  return Number(parameters[id] ?? 0);
}

export function minGridSide(grid: GridMetrics) {
  return Math.max(1, Math.min(grid.columns, grid.rows));
}

export function centeredLayerCount(size: number) {
  const safeSize = Number.isFinite(size)
    ? Math.max(1, Math.floor(size))
    : 1;

  return Math.ceil(safeSize / 2);
}

export function lineSpacingMax(grid: GridMetrics) {
  return Math.max(1, grid.columns + grid.rows);
}

export function offsetMin(size: number) {
  return -offsetRadius(size);
}

export function offsetMax(size: number) {
  return offsetRadius(size);
}

export function modulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

export function isInCenteredBand(position: number, period: number, thickness: number) {
  return modulo(position + Math.floor(thickness / 2), period) < thickness;
}

export function centeredBandIndex(position: number, period: number, thickness: number) {
  return Math.floor((position + Math.floor(thickness / 2)) / period);
}

export function centeredBlockIndex(position: number, size: number) {
  return Math.floor((position + Math.floor(size / 2)) / size);
}

export function getVisibleCenteredBandIndexRange(
  minPosition: number,
  maxPosition: number,
  period: number,
  thickness: number,
) {
  const halfThickness = Math.floor(thickness / 2);
  const first = Math.ceil((minPosition + halfThickness - thickness + 1) / period);
  const last = Math.floor((maxPosition + halfThickness) / period);

  return first <= last ? { first, last } : null;
}

export function normalizeProgress(value: number, size: number) {
  return normalizeRangeProgress(value, 0, size - 1);
}

export function normalizeRangeProgress(value: number, start: number, end: number) {
  if (end <= start) {
    return 0;
  }

  return Math.min(1, Math.max(0, (value - start) / (end - start)));
}

export function lineageSlotFromProgress(progress: number, lineageCount: number) {
  return Math.min(
    lineageCount - 1,
    Math.floor(Math.min(1, Math.max(0, progress)) * lineageCount),
  );
}

function offsetRadius(size: number) {
  return Math.max(0, Math.floor((size - 1) / 2));
}

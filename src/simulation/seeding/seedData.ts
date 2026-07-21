import type { GridMetrics } from '../engine/engineTypes';
import { MAX_LINEAGES } from '../../constants/lineages';
import { clamp, clampInteger } from '../../utilities/numberUtils';
import { CELL_STATE_ALIVE_BYTE, CELL_STATE_DEAD_BYTE } from '../cellState';
import { evaluateSeedAgeStamp } from './seedAgeStamp';
import { evaluateSeedCell, evaluateSeedLineageSlot } from './seedPatterns';
import type { SeedBounds, SeedCellContext, SeedSettings } from './seedTypes';

export type SeedDataOptions = {
  ageStep: number;
  bounds: SeedBounds;
  gridMetrics: GridMetrics;
  lineageIds: readonly number[];
  settings: SeedSettings;
};

export function createSeedData({
  ageStep,
  bounds,
  gridMetrics,
  lineageIds,
  settings,
}: SeedDataOptions) {
  const seedData = new Uint8Array(gridMetrics.columns * gridMetrics.rows * 4);
  const startX = clampInteger(bounds.x, 0, gridMetrics.columns);
  const startY = clampInteger(bounds.y, 0, gridMetrics.rows);
  const endX = clampInteger(bounds.x + bounds.width, 0, gridMetrics.columns);
  const endY = clampInteger(bounds.y + bounds.height, 0, gridMetrics.rows);
  const safeLineageIds = normalizeLineageIds(lineageIds);
  const boundsCenterX = Math.floor(bounds.width / 2);
  const boundsCenterY = Math.floor(bounds.height / 2);
  const gridCenterX = Math.floor(gridMetrics.columns / 2);
  const gridCenterY = Math.floor(gridMetrics.rows / 2);

  for (let y = startY; y < endY; y += 1) {
    for (let x = startX; x < endX; x += 1) {
      const context = createSeedCellContext({
        bounds,
        boundsCenterX,
        boundsCenterY,
        gridCenterX,
        gridCenterY,
        gridMetrics,
        settings,
        x,
        y,
      });
      const patternAlive = evaluateSeedCell(settings.patternId, context);
      const alive = settings.inverted ? !patternAlive : patternAlive;
      const index = (y * gridMetrics.columns + x) * 4;

      if (!alive) {
        seedData[index] = CELL_STATE_DEAD_BYTE;
        continue;
      }

      const phase = evaluateSeedAgeStamp({
        ageStep,
        boundsHeight: bounds.height,
        boundsWidth: bounds.width,
        localX: context.localX,
        localY: context.localY,
        mode: settings.ageStampMode,
        seedValue: settings.seedValue,
      });
      const [highByte, lowByte] = packPhase(phase);
      const lineageSlot = evaluateSeedLineageSlot(
        settings.patternId,
        context,
        safeLineageIds.length,
      );

      seedData[index] = CELL_STATE_ALIVE_BYTE;
      seedData[index + 1] = highByte;
      seedData[index + 2] = lowByte;
      seedData[index + 3] = safeLineageIds[modulo(lineageSlot, safeLineageIds.length)];
    }
  }

  return seedData;
}

function createSeedCellContext({
  bounds,
  boundsCenterX,
  boundsCenterY,
  gridCenterX,
  gridCenterY,
  gridMetrics,
  settings,
  x,
  y,
}: {
  bounds: SeedBounds;
  boundsCenterX: number;
  boundsCenterY: number;
  gridCenterX: number;
  gridCenterY: number;
  gridMetrics: GridMetrics;
  settings: SeedSettings;
  x: number;
  y: number;
}): SeedCellContext {
  const localX = x - bounds.x;
  const localY = y - bounds.y;

  return {
    x,
    y,
    localX,
    localY,
    centeredX: localX - boundsCenterX,
    centeredY: localY - boundsCenterY,
    gridCenteredX: x - gridCenterX,
    gridCenteredY: y - gridCenterY,
    boundsWidth: bounds.width,
    boundsHeight: bounds.height,
    gridWidth: gridMetrics.columns,
    gridHeight: gridMetrics.rows,
    parameters: settings.parameters,
    seedValue: settings.seedValue,
  };
}

function normalizeLineageIds(lineageIds: readonly number[]) {
  const safeLineageIds = Array.from(
    new Set(lineageIds.map((lineageId) => clampInteger(lineageId, 0, MAX_LINEAGES - 1))),
  );

  return safeLineageIds.length > 0 ? safeLineageIds : [0];
}

function modulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

function packPhase(phase: number): [number, number] {
  const encoded = Math.round(clamp(phase, 0, 1) * 65535);
  const highByte = Math.floor(encoded / 256);
  const lowByte = encoded - highByte * 256;

  return [highByte, lowByte];
}

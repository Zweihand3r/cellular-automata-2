import type { GridMetrics } from '../engine/engineTypes';
import { clamp, clampInteger } from '../../utilities/numberUtils';
import { CELL_STATE_ALIVE_BYTE, CELL_STATE_DEAD_BYTE } from '../cellState';
import { applySeedDataTransforms } from '../canvasTransforms';
import { evaluateSeedAgeStamp, mapSeedAgeStampCoordinates } from './seedAgeStamp';
import { createSeededRandom } from './seedRandom';
import { evaluateSeedCell } from './seedPatterns';
import type { SeedBounds, SeedSettings } from './seedTypes';

export type SeedDataOptions = {
  ageStep: number;
  bounds: SeedBounds;
  gridMetrics: GridMetrics;
  lineageId: number;
  settings: SeedSettings;
};

export function createSeedData({
  ageStep,
  bounds,
  gridMetrics,
  lineageId,
  settings,
}: SeedDataOptions) {
  const seedData = new Uint8Array(gridMetrics.columns * gridMetrics.rows * 4);
  const random = createSeededRandom(settings.seedValue);
  const startX = clampInteger(bounds.x, 0, gridMetrics.columns);
  const startY = clampInteger(bounds.y, 0, gridMetrics.rows);
  const endX = clampInteger(bounds.x + bounds.width, 0, gridMetrics.columns);
  const endY = clampInteger(bounds.y + bounds.height, 0, gridMetrics.rows);
  const [ageHighByte, ageLowByte] = packPhase(ageStep);
  const safeLineageId = clampInteger(lineageId, 0, 7);
  const boundsCenterX = Math.floor(bounds.width / 2);
  const boundsCenterY = Math.floor(bounds.height / 2);
  const gridCenterX = Math.floor(gridMetrics.columns / 2);
  const gridCenterY = Math.floor(gridMetrics.rows / 2);

  for (let y = startY; y < endY; y += 1) {
    for (let x = startX; x < endX; x += 1) {
      const localX = x - bounds.x;
      const localY = y - bounds.y;
      const alive = evaluateSeedCell(settings.patternId, {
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
        seededRandom: random,
      });
      const index = (y * gridMetrics.columns + x) * 4;

      seedData[index] = alive ? CELL_STATE_ALIVE_BYTE : CELL_STATE_DEAD_BYTE;
      seedData[index + 1] = alive ? ageHighByte : 0;
      seedData[index + 2] = alive ? ageLowByte : 0;
      seedData[index + 3] = alive ? safeLineageId : 0;
    }
  }

  const transformedData = applySeedDataTransforms({
    ageBytes: [ageHighByte, ageLowByte],
    bounds: {
      endX,
      endY,
      startX,
      startY,
    },
    data: seedData,
    lineageByte: safeLineageId,
    transforms: settings.transforms,
    width: gridMetrics.columns,
  });

  for (let y = startY; y < endY; y += 1) {
    for (let x = startX; x < endX; x += 1) {
      const index = (y * gridMetrics.columns + x) * 4;

      if (transformedData[index] !== CELL_STATE_ALIVE_BYTE) {
        continue;
      }

      const ageCoordinate = mapSeedAgeStampCoordinates({
        endX,
        endY,
        startX,
        startY,
        transforms: settings.transforms,
        x,
        y,
      });
      const phase = evaluateSeedAgeStamp({
        ageStep,
        boundsHeight: bounds.height,
        boundsWidth: bounds.width,
        localX: ageCoordinate.x - bounds.x,
        localY: ageCoordinate.y - bounds.y,
        mode: settings.ageStampMode,
        seedValue: settings.seedValue,
      });
      const [highByte, lowByte] = packPhase(phase);

      transformedData[index + 1] = highByte;
      transformedData[index + 2] = lowByte;
    }
  }

  return transformedData;
}

function packPhase(phase: number): [number, number] {
  const encoded = Math.round(clamp(phase, 0, 1) * 65535);
  const highByte = Math.floor(encoded / 256);
  const lowByte = encoded - highByte * 256;

  return [highByte, lowByte];
}

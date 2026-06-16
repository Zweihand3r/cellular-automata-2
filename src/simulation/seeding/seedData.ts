import type { GridMetrics } from '../engine/AutomataEngine';
import { createSeededRandom } from './seedRandom';
import { evaluateSeedCell } from './seedPatterns';
import type { SeedBounds, SeedSettings } from './seedTypes';

export type SeedDataOptions = {
  ageStep: number;
  bounds: SeedBounds;
  gridMetrics: GridMetrics;
  settings: SeedSettings;
};

export function createSeedData({
  ageStep,
  bounds,
  gridMetrics,
  settings,
}: SeedDataOptions) {
  const seedData = new Uint8Array(gridMetrics.columns * gridMetrics.rows * 4);
  const random = createSeededRandom(settings.seedValue);
  const startX = clamp(bounds.x, 0, gridMetrics.columns);
  const startY = clamp(bounds.y, 0, gridMetrics.rows);
  const endX = clamp(bounds.x + bounds.width, 0, gridMetrics.columns);
  const endY = clamp(bounds.y + bounds.height, 0, gridMetrics.rows);
  const ageValue = Math.round(ageStep * 255);

  for (let y = startY; y < endY; y += 1) {
    for (let x = startX; x < endX; x += 1) {
      const alive = evaluateSeedCell(settings.patternId, {
        x,
        y,
        localX: x - bounds.x,
        localY: y - bounds.y,
        boundsWidth: bounds.width,
        boundsHeight: bounds.height,
        gridWidth: gridMetrics.columns,
        gridHeight: gridMetrics.rows,
        parameters: settings.parameters,
        seedValue: settings.seedValue,
        seededRandom: random,
      });
      const index = (y * gridMetrics.columns + x) * 4;

      seedData[index] = alive ? 255 : 0;
      seedData[index + 1] = alive ? ageValue : 0;
      seedData[index + 3] = 255;
    }
  }

  return seedData;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Math.floor(value)));
}

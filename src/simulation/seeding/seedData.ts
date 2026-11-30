import type { GridMetrics } from '../engine/engineTypes';
import { clampInteger } from '../../utilities/numberUtils';
import { CELL_STATE_ALIVE_BYTE, CELL_STATE_DEAD_BYTE } from '../cellState';
import type { TrailOnset } from '../../constants/visualLayers';
import { createImageSeedData } from './imageSeedData';
import { createFixedPatternSeedData } from './fixedPatternSeedData';
import { evaluateSeedAgeStamp } from './seedAgeStamp';
import { normalizeSeedLineageIds } from './seedLineages';
import { evaluateSeedCell, evaluateSeedLineageSlot } from './seedPatterns';
import { packSeedPhase } from './seedPhase';
import { resolveSeedBounds } from './seedRegion';
import type {
  SeedBounds,
  SeedCellContext,
  SeedSettings,
  SeedSource,
} from './seedTypes';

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
  const safeLineageIds = normalizeSeedLineageIds(lineageIds);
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
        patternStep: (stepCount) => evaluateSeedLineageSlot(
          settings.patternId,
          context,
          stepCount,
        ),
        ramp: settings.ageStampRamp,
        seedValue: settings.seedValue,
      });
      const [highByte, lowByte] = packSeedPhase(phase);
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

export function createSeedSourceData({
  ageStep,
  gridMetrics,
  source,
  stateCount,
  trailLength,
  trailLoop,
  trailOnset,
}: {
  ageStep: number;
  gridMetrics: GridMetrics;
  source: SeedSource;
  stateCount: number;
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
}) {
  if (source.type === 'image') {
    return createImageSeedData({
      ageStep,
      asset: source.asset,
      gridMetrics,
      lineageIds: source.lineageIds,
      settings: source.settings,
    });
  }

  if (source.type === 'fixed-pattern') {
    return createFixedPatternSeedData({
      ageStep,
      gridMetrics,
      lineageIds: source.lineageIds,
      settings: source.settings,
      stateCount,
      trailLength,
      trailLoop,
      trailOnset,
    });
  }

  return createSeedData({
    ageStep,
    bounds: resolveSeedBounds(source.settings.region, gridMetrics),
    gridMetrics,
    lineageIds: source.lineageIds,
    settings: source.settings,
  });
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

function modulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

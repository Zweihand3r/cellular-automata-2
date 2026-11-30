import type { GridMetrics } from '../engine/engineTypes';
import {
  createFixedPatternStateMask,
  normalizeFixedPatternSettings,
} from '../patterns/fixedPattern';
import {
  visitPatternPlacements,
  type PatternPlacementInstance,
} from '../patterns/patternPlacement';
import { CELL_STATE_ALIVE_BYTE } from '../cellState';
import { getRefractoryTrailPhase, packTrailPhase } from '../cellPhase';
import type { TrailOnset } from '../../constants/visualLayers';
import { evaluateSeedAgeStamp } from './seedAgeStamp';
import { normalizeSeedLineageIds } from './seedLineages';
import { packSeedPhase } from './seedPhase';
import type { FixedPatternSeedSettings } from './seedTypes';

export function createFixedPatternSeedData({
  ageStep,
  gridMetrics,
  lineageIds,
  settings,
  stateCount,
  trailLength,
  trailLoop,
  trailOnset,
}: {
  ageStep: number;
  gridMetrics: GridMetrics;
  lineageIds: readonly number[];
  settings: FixedPatternSeedSettings;
  stateCount: number;
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
}) {
  const data = new Uint8Array(gridMetrics.columns * gridMetrics.rows * 4);
  const normalizedSettings = normalizeFixedPatternSettings(settings);
  const pattern = createFixedPatternStateMask(
    normalizedSettings,
    stateCount,
  );
  const safeLineageIds = normalizeSeedLineageIds(lineageIds);

  visitPatternPlacements({
    patternHeight: pattern.height,
    patternWidth: pattern.width,
    placement: normalizedSettings.placement,
    targetHeight: gridMetrics.rows,
    targetWidth: gridMetrics.columns,
    visit: (instance) => {
      const lineageId = safeLineageIds[
        instance.index % safeLineageIds.length
      ];

      stampPatternInstance({
        ageStep,
        data,
        gridMetrics,
        instance,
        lineageId,
        pattern,
        settings,
        stateCount,
        trailLength,
        trailLoop,
        trailOnset,
      });
    },
  });

  return data;
}

function stampPatternInstance({
  ageStep,
  data,
  gridMetrics,
  instance,
  lineageId,
  pattern,
  settings,
  stateCount,
  trailLength,
  trailLoop,
  trailOnset,
}: {
  ageStep: number;
  data: Uint8Array;
  gridMetrics: GridMetrics;
  instance: PatternPlacementInstance;
  lineageId: number;
  pattern: ReturnType<typeof createFixedPatternStateMask>;
  settings: FixedPatternSeedSettings;
  stateCount: number;
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
}) {
  for (let localY = 0; localY < pattern.height; localY += 1) {
    const y = instance.y + localY;

    if (
      y < 0
      || y >= gridMetrics.rows
      || y < instance.bounds.y
      || y >= instance.bounds.y + instance.bounds.height
    ) {
      continue;
    }

    for (let localX = 0; localX < pattern.width; localX += 1) {
      const x = instance.x + localX;

      if (
        x < 0
        || x >= gridMetrics.columns
        || x < instance.bounds.x
        || x >= instance.bounds.x + instance.bounds.width
      ) {
        continue;
      }

      const cellState = pattern.data[localY * pattern.width + localX];

      if (cellState === 0) {
        continue;
      }

      const index = (y * gridMetrics.columns + x) * 4;

      data[index] = cellState;
      data[index + 3] = lineageId;

      if (cellState !== CELL_STATE_ALIVE_BYTE) {
        const phase = getRefractoryTrailPhase({
          stateCount,
          refractoryState: cellState,
          trailLength,
          trailLoop,
          trailOnset,
        });
        const [highByte, lowByte] = packTrailPhase(phase);
        data[index + 1] = highByte;
        data[index + 2] = lowByte;
        continue;
      }

      const phase = evaluateSeedAgeStamp({
        ageStep,
        boundsHeight: pattern.height,
        boundsWidth: pattern.width,
        localX,
        localY,
        mode: settings.ageStampMode,
        // Follow mode steps from one placed copy to the next.
        patternStep: () => instance.index,
        ramp: settings.ageStampRamp,
        seedValue: settings.seedValue,
      });
      const [highByte, lowByte] = packSeedPhase(phase);

      data[index + 1] = highByte;
      data[index + 2] = lowByte;
    }
  }
}

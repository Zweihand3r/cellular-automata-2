import type {
  SeedAgeStampMode,
  SeedAgeStampRamp,
} from '../../../constants/seedOptions';
import type {
  VolumeGridDimensions,
  VolumeWorldShape,
} from '../../../state/volume/volumeTypes';
import { CELL_STATE_ALIVE_BYTE } from '../../cellState';
import { normalizeSeedLineageIds } from '../../seeding/seedLineages';
import { packSeedPhase } from '../../seeding/seedPhase';
import {
  resolveVolumeSeedBounds,
} from '../../seeding/seedRegion';
import type {
  SeedParameterValues,
  VolumeSeedRegion,
} from '../../seeding/seedTypes';
import {
  createVolumeAtlasLayout,
  getVolumeAtlasDataIndex,
} from '../atlas/volumeAtlasLayout';
import { containsVolumeCell } from '../domain/volumeWorldDomain';
import {
  evaluateVolumeSeedCell,
  evaluateVolumeSeedLineageSlot,
} from './volumeSeedPatterns';
import { evaluateVolumeSeedAgeStamp } from './volumeSeedAgeStamp';
import type {
  VolumeSeedCellContext,
  VolumeSeedPatternId,
} from './volumeSeedTypes';

export function createVolumeSeedState({
  ageGradient,
  gridDimensions,
  seedAgeStampMode,
  seedAgeStampRamp,
  seedInverted,
  seedLineageIds,
  seedParameters,
  seedPatternId,
  seedRegion,
  seedValue,
  worldShape,
}: {
  ageGradient: {
    ageStep: number;
  };
  gridDimensions: VolumeGridDimensions;
  seedAgeStampMode: SeedAgeStampMode;
  seedAgeStampRamp: SeedAgeStampRamp;
  seedInverted: boolean;
  seedLineageIds: readonly number[];
  seedParameters: SeedParameterValues;
  seedPatternId: VolumeSeedPatternId;
  seedRegion: VolumeSeedRegion;
  seedValue: string;
  worldShape: VolumeWorldShape;
}) {
  const layout = createVolumeAtlasLayout(gridDimensions);
  const data = new Uint8Array(
    layout.atlasWidth *
    layout.atlasHeight *
    4,
  );
  const { width, height, depth } = layout.dimensions;
  const safeLineageIds = normalizeSeedLineageIds(seedLineageIds);
  const bounds = resolveVolumeSeedBounds(
    seedRegion,
    layout.dimensions,
  );

  for (
    let z = bounds.startZ;
    z < bounds.startZ + bounds.depth;
    z += 1
  ) {
    for (
      let y = bounds.startY;
      y < bounds.startY + bounds.height;
      y += 1
    ) {
      for (
        let x = bounds.startX;
        x < bounds.startX + bounds.width;
        x += 1
      ) {
        if (!containsVolumeCell(
          worldShape,
          layout.dimensions,
          x,
          y,
          z,
        )) {
          continue;
        }

        const context = createVolumeSeedCellContext({
          bounds,
          gridDepth: depth,
          gridHeight: height,
          gridWidth: width,
          seedParameters,
          seedValue,
          x,
          y,
          z,
        });

        const patternAlive = evaluateVolumeSeedCell(
          seedPatternId,
          context,
        );
        const alive = seedInverted ? !patternAlive : patternAlive;

        if (!alive) {
          continue;
        }

        const dataIndex = getVolumeAtlasDataIndex(layout, x, y, z);
        const phase = evaluateVolumeSeedAgeStamp({
          ageStep: ageGradient.ageStep,
          depth: bounds.depth,
          height: bounds.height,
          mode: seedAgeStampMode,
          patternStep: (stepCount) => evaluateVolumeSeedLineageSlot(
            seedPatternId,
            context,
            stepCount,
          ),
          ramp: seedAgeStampRamp,
          seedValue,
          width: bounds.width,
          x: context.localX,
          y: context.localY,
          z: context.localZ,
        });
        const [highByte, lowByte] = packSeedPhase(phase);
        const lineageSlot = evaluateVolumeSeedLineageSlot(
          seedPatternId,
          context,
          safeLineageIds.length,
        );

        data[dataIndex] = CELL_STATE_ALIVE_BYTE;
        data[dataIndex + 1] = highByte;
        data[dataIndex + 2] = lowByte;
        data[dataIndex + 3] = safeLineageIds[
          modulo(lineageSlot, safeLineageIds.length)
        ];
      }
    }
  }

  return { data, layout };
}

function createVolumeSeedCellContext({
  bounds,
  gridDepth,
  gridHeight,
  gridWidth,
  seedParameters,
  seedValue,
  x,
  y,
  z,
}: {
  bounds: ReturnType<typeof resolveVolumeSeedBounds>;
  gridDepth: number;
  gridHeight: number;
  gridWidth: number;
  seedParameters: SeedParameterValues;
  seedValue: string;
  x: number;
  y: number;
  z: number;
}): VolumeSeedCellContext {
  const localX = x - bounds.startX;
  const localY = y - bounds.startY;
  const localZ = z - bounds.startZ;

  return {
    boundsDepth: bounds.depth,
    boundsHeight: bounds.height,
    boundsWidth: bounds.width,
    centeredX: localX - (bounds.width - 1) * 0.5,
    centeredY: localY - (bounds.height - 1) * 0.5,
    centeredZ: localZ - (bounds.depth - 1) * 0.5,
    gridDepth,
    gridHeight,
    gridWidth,
    localX,
    localY,
    localZ,
    normalizedX: ((localX + 0.5) / bounds.width) * 2 - 1,
    normalizedY: ((localY + 0.5) / bounds.height) * 2 - 1,
    normalizedZ: ((localZ + 0.5) / bounds.depth) * 2 - 1,
    parameters: seedParameters,
    seedValue,
    x,
    y,
    z,
  };
}

function modulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

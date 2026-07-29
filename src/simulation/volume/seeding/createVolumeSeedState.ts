import type { SeedAgeStampMode } from '../../../constants/seedOptions';
import type {
  VolumeGridDimensions,
  VolumeWorldShape,
} from '../../../state/volume/volumeTypes';
import { CELL_STATE_ALIVE_BYTE } from '../../cellState';
import { normalizeSeedLineageIds } from '../../seeding/seedLineages';
import { packSeedPhase } from '../../seeding/seedPhase';
import type { SeedParameterValues } from '../../seeding/seedTypes';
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
  seedInverted,
  seedLineageIds,
  seedParameters,
  seedPatternId,
  seedValue,
  worldShape,
}: {
  ageGradient: {
    ageStep: number;
  };
  gridDimensions: VolumeGridDimensions;
  seedAgeStampMode: SeedAgeStampMode;
  seedInverted: boolean;
  seedLineageIds: readonly number[];
  seedParameters: SeedParameterValues;
  seedPatternId: VolumeSeedPatternId;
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

  for (let z = 0; z < depth; z += 1) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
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
          depth,
          height,
          seedParameters,
          seedValue,
          width,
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
          depth,
          height,
          mode: seedAgeStampMode,
          seedValue,
          width,
          x,
          y,
          z,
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
  depth,
  height,
  seedParameters,
  seedValue,
  width,
  x,
  y,
  z,
}: {
  depth: number;
  height: number;
  seedParameters: SeedParameterValues;
  seedValue: string;
  width: number;
  x: number;
  y: number;
  z: number;
}): VolumeSeedCellContext {
  return {
    centeredX: x - (width - 1) * 0.5,
    centeredY: y - (height - 1) * 0.5,
    centeredZ: z - (depth - 1) * 0.5,
    depth,
    height,
    normalizedX: ((x + 0.5) / width) * 2 - 1,
    normalizedY: ((y + 0.5) / height) * 2 - 1,
    normalizedZ: ((z + 0.5) / depth) * 2 - 1,
    parameters: seedParameters,
    seedValue,
    width,
    x,
    y,
    z,
  };
}

function modulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

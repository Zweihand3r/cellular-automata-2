import { DEFAULT_VOLUME_AGE_LENGTH } from '../../../constants/volumeDefaults';
import type { VolumeGridDimensions } from '../../../state/volume/volumeTypes';
import { CELL_STATE_ALIVE_BYTE } from '../../cellState';
import { normalizeSeedLineageIds } from '../../seeding/seedLineages';
import { packSeedPhase } from '../../seeding/seedPhase';
import type { SeedParameterValues } from '../../seeding/seedTypes';
import {
  createVolumeAtlasLayout,
  getVolumeAtlasDataIndex,
} from '../atlas/volumeAtlasLayout';
import {
  evaluateVolumeSeedCell,
  evaluateVolumeSeedLineageSlot,
} from './volumeSeedPatterns';
import type {
  VolumeSeedCellContext,
  VolumeSeedPatternId,
} from './volumeSeedTypes';

export function createVolumeSeedState({
  gridDimensions,
  seedLineageIds,
  seedParameters,
  seedPatternId,
  seedValue,
}: {
  gridDimensions: VolumeGridDimensions;
  seedLineageIds: readonly number[];
  seedParameters: SeedParameterValues;
  seedPatternId: VolumeSeedPatternId;
  seedValue: string;
}) {
  const layout = createVolumeAtlasLayout(gridDimensions);
  const data = new Uint8Array(
    layout.atlasWidth *
    layout.atlasHeight *
    4,
  );
  const { width, height, depth } = layout.dimensions;
  const safeLineageIds = normalizeSeedLineageIds(seedLineageIds);
  const [highByte, lowByte] = packSeedPhase(
    1 / DEFAULT_VOLUME_AGE_LENGTH,
  );

  for (let z = 0; z < depth; z += 1) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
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

        if (!evaluateVolumeSeedCell(seedPatternId, context)) {
          continue;
        }

        const dataIndex = getVolumeAtlasDataIndex(layout, x, y, z);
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

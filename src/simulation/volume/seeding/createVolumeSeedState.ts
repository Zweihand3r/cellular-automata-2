import { CELL_STATE_ALIVE_BYTE } from '../../cellState';
import { randomFromSeed } from '../../seeding/seedRandom';
import { packSeedPhase } from '../../seeding/seedPhase';
import { DEFAULT_VOLUME_AGE_LENGTH } from '../../../constants/volumeDefaults';
import {
  createVolumeAtlasLayout,
  getVolumeAtlasDataIndex,
} from '../atlas/volumeAtlasLayout';
import type {
  VolumeGridDimensions,
  VolumeSeedMode,
} from '../../../state/volume/volumeTypes';

export function createVolumeSeedState({
  gridDimensions,
  seedDensity,
  seedMode,
  seedRadius,
  seedValue,
}: {
  gridDimensions: VolumeGridDimensions;
  seedDensity: number;
  seedMode: VolumeSeedMode;
  seedRadius: number;
  seedValue: string;
}) {
  const layout = createVolumeAtlasLayout(gridDimensions);
  const data = new Uint8Array(
    layout.atlasWidth *
    layout.atlasHeight *
    4,
  );
  const { width, height, depth } = layout.dimensions;
  const [highByte, lowByte] = packSeedPhase(
    1 / DEFAULT_VOLUME_AGE_LENGTH,
  );

  for (let z = 0; z < depth; z += 1) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (!isSeedCellAlive({
          depth,
          height,
          seedDensity,
          seedMode,
          seedRadius,
          seedValue,
          width,
          x,
          y,
          z,
        })) {
          continue;
        }

        const dataIndex = getVolumeAtlasDataIndex(layout, x, y, z);

        data[dataIndex] = CELL_STATE_ALIVE_BYTE;
        data[dataIndex + 1] = highByte;
        data[dataIndex + 2] = lowByte;
      }
    }
  }

  return { data, layout };
}

type SeedCellContext = {
  depth: number;
  height: number;
  seedDensity: number;
  seedMode: VolumeSeedMode;
  seedRadius: number;
  seedValue: string;
  width: number;
  x: number;
  y: number;
  z: number;
};

function isSeedCellAlive({
  depth,
  height,
  seedDensity,
  seedMode,
  seedRadius,
  seedValue,
  width,
  x,
  y,
  z,
}: SeedCellContext) {
  if (seedMode === 'noise') {
    return randomFromSeed(seedValue, x, y, z) < seedDensity;
  }

  const normalizedX = ((x + 0.5) / width) * 2 - 1;
  const normalizedY = ((y + 0.5) / height) * 2 - 1;
  const normalizedZ = ((z + 0.5) / depth) * 2 - 1;
  const radiusSquared =
    normalizedX * normalizedX +
    normalizedY * normalizedY +
    normalizedZ * normalizedZ;

  return radiusSquared <= seedRadius * seedRadius;
}

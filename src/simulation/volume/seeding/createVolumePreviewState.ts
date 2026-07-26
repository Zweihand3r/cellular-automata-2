import { CELL_STATE_ALIVE_BYTE } from '../../cellState';
import { randomFromSeed } from '../../seeding/seedRandom';
import { packSeedPhase } from '../../seeding/seedPhase';
import {
  createVolumeAtlasLayout,
  getVolumeAtlasDataIndex,
} from '../atlas/volumeAtlasLayout';
import type { VolumeGridDimensions } from '../../../state/volume/volumeTypes';

const PREVIEW_SEED_RADIUS = 0.84;
const PREVIEW_SEED_DENSITY = 0.18;

export function createVolumePreviewState({
  gridDimensions,
  seedValue,
}: {
  gridDimensions: VolumeGridDimensions;
  seedValue: string;
}) {
  const layout = createVolumeAtlasLayout(gridDimensions);
  const data = new Uint8Array(
    layout.atlasWidth *
    layout.atlasHeight *
    4,
  );
  const { width, height, depth } = layout.dimensions;

  for (let z = 0; z < depth; z += 1) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (!isPreviewCellAlive(seedValue, x, y, z, width, height, depth)) {
          continue;
        }

        const dataIndex = getVolumeAtlasDataIndex(layout, x, y, z);
        const phase = randomFromSeed(seedValue, x, z, y + 101);
        const [highByte, lowByte] = packSeedPhase(phase);

        data[dataIndex] = CELL_STATE_ALIVE_BYTE;
        data[dataIndex + 1] = highByte;
        data[dataIndex + 2] = lowByte;
      }
    }
  }

  return { data, layout };
}

function isPreviewCellAlive(
  seedValue: string,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
) {
  const normalizedX = ((x + 0.5) / width) * 2 - 1;
  const normalizedY = ((y + 0.5) / height) * 2 - 1;
  const normalizedZ = ((z + 0.5) / depth) * 2 - 1;
  const radiusSquared =
    normalizedX * normalizedX +
    normalizedY * normalizedY +
    normalizedZ * normalizedZ;

  if (radiusSquared > PREVIEW_SEED_RADIUS * PREVIEW_SEED_RADIUS) {
    return false;
  }

  return randomFromSeed(seedValue, x, y, z) < PREVIEW_SEED_DENSITY;
}

import { CELL_STATE_ALIVE_BYTE } from '../../cellState';
import { normalizeSeedLineageIds } from '../../seeding/seedLineages';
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
  seedLineageIds,
  seedDensity,
  seedMode,
  seedRadius,
  seedValue,
}: {
  gridDimensions: VolumeGridDimensions;
  seedLineageIds: readonly number[];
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
  const safeLineageIds = normalizeSeedLineageIds(seedLineageIds);
  const lineageSeedValue = `${seedValue}:lineage`;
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
        data[dataIndex + 3] = getVolumeSeedLineageId({
          depth,
          height,
          lineageIds: safeLineageIds,
          lineageSeedValue,
          seedMode,
          width,
          x,
          y,
          z,
        });
      }
    }
  }

  return { data, layout };
}

function getVolumeSeedLineageId({
  depth,
  height,
  lineageIds,
  lineageSeedValue,
  seedMode,
  width,
  x,
  y,
  z,
}: {
  depth: number;
  height: number;
  lineageIds: readonly number[];
  lineageSeedValue: string;
  seedMode: VolumeSeedMode;
  width: number;
  x: number;
  y: number;
  z: number;
}) {
  if (lineageIds.length === 1) {
    return lineageIds[0];
  }

  const lineageSlot = seedMode === 'noise'
    ? Math.floor(
        randomFromSeed(lineageSeedValue, x, y, z) * lineageIds.length,
      )
    : getDeterministicSpatialSlot({
        depth,
        height,
        slotCount: lineageIds.length,
        width,
        x,
        y,
        z,
      });

  return lineageIds[lineageSlot] ?? lineageIds[0];
}

function getDeterministicSpatialSlot({
  depth,
  height,
  slotCount,
  width,
  x,
  y,
  z,
}: {
  depth: number;
  height: number;
  slotCount: number;
  width: number;
  x: number;
  y: number;
  z: number;
}) {
  const normalizedX = (x + 0.5) / width;
  const normalizedY = (y + 0.5) / height;
  const normalizedZ = (z + 0.5) / depth;
  const spatialBand = Math.floor(
    (normalizedX + normalizedY * 1.37 + normalizedZ * 1.91) * slotCount,
  );

  return spatialBand % slotCount;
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

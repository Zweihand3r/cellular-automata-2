import type {
  VolumeGridDimensions,
  VolumeWorldShape,
} from '../../../state/volume/volumeTypes';

const VOLUME_WORLD_SHAPE_VALUES: Record<VolumeWorldShape, number> = {
  cube: 0,
  sphere: 1,
};

export function containsVolumeCell(
  worldShape: VolumeWorldShape,
  dimensions: VolumeGridDimensions,
  x: number,
  y: number,
  z: number,
) {
  if (worldShape === 'cube') {
    return true;
  }

  const centeredX = x + 0.5 - dimensions.width * 0.5;
  const centeredY = y + 0.5 - dimensions.height * 0.5;
  const centeredZ = z + 0.5 - dimensions.depth * 0.5;
  const radius = Math.min(
    dimensions.width,
    dimensions.height,
    dimensions.depth,
  ) * 0.5;

  return (
    centeredX * centeredX +
    centeredY * centeredY +
    centeredZ * centeredZ
  ) <= radius * radius;
}

export function getVolumeWorldShapeValue(worldShape: VolumeWorldShape) {
  return VOLUME_WORLD_SHAPE_VALUES[worldShape];
}

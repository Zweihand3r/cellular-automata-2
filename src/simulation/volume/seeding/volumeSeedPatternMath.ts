import type { VolumeGridDimensions } from '../../../state/volume/volumeTypes';
import type { VolumeSeedCellContext } from './volumeSeedTypes';

export function minVolumeSide(dimensions: VolumeGridDimensions) {
  return Math.max(
    1,
    Math.min(
      dimensions.width,
      dimensions.height,
      dimensions.depth,
    ),
  );
}

export function volumeSeedSpacingMax(
  dimensions: VolumeGridDimensions,
) {
  return Math.max(
    1,
    dimensions.width + dimensions.height + dimensions.depth,
  );
}

export function spatialVolumeLineageSlot(
  context: VolumeSeedCellContext,
  lineageCount: number,
) {
  const normalizedX = (context.normalizedX + 1) * 0.5;
  const normalizedY = (context.normalizedY + 1) * 0.5;
  const normalizedZ = (context.normalizedZ + 1) * 0.5;
  const spatialBand = Math.floor(
    (
      normalizedX +
      normalizedY * 1.37 +
      normalizedZ * 1.91
    ) * lineageCount,
  );

  return spatialBand % lineageCount;
}

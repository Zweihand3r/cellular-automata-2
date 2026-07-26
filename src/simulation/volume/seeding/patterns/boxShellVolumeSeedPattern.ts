import {
  numberParameter,
  numberValue,
} from '../../../seeding/patterns/seedPatternMath';
import type {
  VolumeSeedCellContext,
  VolumeSeedPatternModule,
} from '../volumeSeedTypes';
import {
  minVolumeSide,
  spatialVolumeLineageSlot,
} from '../volumeSeedPatternMath';

const DEFAULT_SIZE_PERCENT = 64;
const DEFAULT_THICKNESS = 1;

export const boxShellVolumeSeedPattern: VolumeSeedPatternModule = {
  definition: {
    description: 'A centered hollow voxel box with adjustable shell thickness.',
    getParameters: (dimensions) => [
      numberParameter(
        'size',
        'Size',
        DEFAULT_SIZE_PERCENT,
        30,
        90,
        1,
        '%',
      ),
      numberParameter(
        'thickness',
        'Thickness',
        DEFAULT_THICKNESS,
        1,
        Math.max(1, Math.floor(minVolumeSide(dimensions) / 8)),
      ),
    ],
    id: 'box-shell',
    name: 'Box Shell',
    stochastic: false,
  },
  evaluateCell: isBoxShellCell,
  evaluateLineageSlot: spatialVolumeLineageSlot,
};

function isBoxShellCell(context: VolumeSeedCellContext) {
  const minimumSide = Math.min(
    context.width,
    context.height,
    context.depth,
  );
  const sizePercent =
    numberValue(context.parameters, 'size') || DEFAULT_SIZE_PERCENT;
  const size = getCenteredBoxSize(minimumSide, sizePercent);
  const halfExtent = (size - 1) * 0.5;
  const thickness = Math.max(
    1,
    numberValue(context.parameters, 'thickness') || DEFAULT_THICKNESS,
  );
  const innerExtent = halfExtent - thickness;
  const absoluteX = Math.abs(context.centeredX);
  const absoluteY = Math.abs(context.centeredY);
  const absoluteZ = Math.abs(context.centeredZ);
  const isInsideBox =
    absoluteX <= halfExtent &&
    absoluteY <= halfExtent &&
    absoluteZ <= halfExtent;

  return isInsideBox && (
    absoluteX > innerExtent ||
    absoluteY > innerExtent ||
    absoluteZ > innerExtent
  );
}

function getCenteredBoxSize(minimumSide: number, sizePercent: number) {
  const requestedSize = Math.max(
    Math.min(minimumSide, 3),
    Math.min(
      minimumSide,
      Math.round(minimumSide * sizePercent / 100),
    ),
  );

  if (requestedSize % 2 === minimumSide % 2) {
    return requestedSize;
  }

  // Match the grid parity so the cube remains centered on its voxel lattice.
  return requestedSize < minimumSide
    ? requestedSize + 1
    : requestedSize - 1;
}

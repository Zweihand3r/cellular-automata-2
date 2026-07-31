import {
  modulo,
  numberParameter,
  numberValue,
  offsetMax,
  offsetMin,
} from '../../../seeding/patterns/seedPatternMath';
import type {
  VolumeSeedCellContext,
  VolumeSeedPatternModule,
} from '../volumeSeedTypes';
import {
  minVolumeSide,
  spatialVolumeLineageSlot,
} from '../volumeSeedPatternMath';

const DEFAULT_THICKNESS = 1;

export const shapeVolumeSeedPattern: VolumeSeedPatternModule = {
  definition: {
    description:
      'A centered geometric volume with adjustable shell thickness and gap.',
    getParameters: (dimensions) => {
      const minimumSide = minVolumeSide(dimensions);
      const bandMax = Math.max(1, Math.floor(minimumSide / 2));

      return [
        {
          defaultValue: 'box',
          id: 'shape',
          label: 'Shape',
          options: [
            { label: 'Box', value: 'box' },
            { label: 'Octahedron', value: 'octahedron' },
            { label: 'Ellipsoid', value: 'ellipsoid' },
          ],
          type: 'select',
        },
        numberParameter(
          'width',
          'Width',
          dimensions.width,
          2,
          Math.max(2, dimensions.width),
        ),
        numberParameter(
          'height',
          'Height',
          dimensions.height,
          2,
          Math.max(2, dimensions.height),
        ),
        numberParameter(
          'depth',
          'Depth',
          dimensions.depth,
          2,
          Math.max(2, dimensions.depth),
        ),
        numberParameter(
          'thickness',
          'Thickness',
          DEFAULT_THICKNESS,
          1,
          bandMax,
        ),
        numberParameter('gap', 'Gap', bandMax, 1, bandMax),
        numberParameter(
          'xOffset',
          'X Offset',
          0,
          offsetMin(dimensions.width),
          offsetMax(dimensions.width),
        ),
        numberParameter(
          'yOffset',
          'Y Offset',
          0,
          offsetMin(dimensions.height),
          offsetMax(dimensions.height),
        ),
        numberParameter(
          'zOffset',
          'Z Offset',
          0,
          offsetMin(dimensions.depth),
          offsetMax(dimensions.depth),
        ),
      ];
    },
    id: 'shape',
    name: 'Shape',
    stochastic: false,
    variantParameterId: 'shape',
  },
  evaluateCell: (context) => getShapeBand(context)?.active ?? false,
  evaluateLineageSlot: (context, lineageCount) => {
    const band = getShapeBand(context);

    if (!band) {
      return 0;
    }

    const thickness = Math.max(
      1,
      numberValue(context.parameters, 'thickness') ||
        DEFAULT_THICKNESS,
    );
    const gap = Math.max(
      1,
      numberValue(context.parameters, 'gap'),
    );

    return band.maxLayer >= thickness + gap
      ? band.index
      : spatialVolumeLineageSlot(context, lineageCount);
  },
};

function getShapeBand(context: VolumeSeedCellContext) {
  const bounds = getShapeBounds(context);

  if (!bounds) {
    return null;
  }

  const inwardDistance = getShapeInwardDistance(context, bounds);

  if (inwardDistance === null) {
    return null;
  }

  const thickness = Math.max(
    1,
    numberValue(context.parameters, 'thickness') ||
      DEFAULT_THICKNESS,
  );
  const gap = Math.max(
    1,
    numberValue(context.parameters, 'gap'),
  );
  const period = thickness + gap;
  const layer = Math.max(0, Math.floor(inwardDistance + 0.001));

  return {
    active: modulo(layer, period) < thickness,
    index: Math.floor(layer / period),
    maxLayer: Math.floor(
      (
        Math.min(bounds.width, bounds.height, bounds.depth)
        - 1
      ) / 2,
    ),
  };
}

function getShapeInwardDistance(
  context: VolumeSeedCellContext,
  bounds: ShapeBounds,
) {
  const point = {
    x: context.x - bounds.centerX,
    y: context.y - bounds.centerY,
    z: context.z - bounds.centerZ,
  };
  const shape = String(context.parameters.shape ?? 'box');

  if (shape === 'ellipsoid') {
    const normalizedDistance = Math.hypot(
      point.x / bounds.radiusX,
      point.y / bounds.radiusY,
      point.z / bounds.radiusZ,
    );

    return normalizedDistance <= 1 + 0.001
      ? (1 - normalizedDistance) * Math.min(
          bounds.radiusX,
          bounds.radiusY,
          bounds.radiusZ,
        )
      : null;
  }

  if (shape === 'octahedron') {
    const normalizedDistance =
      Math.abs(point.x) / bounds.radiusX +
      Math.abs(point.y) / bounds.radiusY +
      Math.abs(point.z) / bounds.radiusZ;

    return normalizedDistance <= 1 + 0.001
      ? (1 - normalizedDistance) * Math.min(
          bounds.radiusX,
          bounds.radiusY,
          bounds.radiusZ,
        )
      : null;
  }

  if (
    context.x < bounds.left ||
    context.x > bounds.right ||
    context.y < bounds.top ||
    context.y > bounds.bottom ||
    context.z < bounds.front ||
    context.z > bounds.back
  ) {
    return null;
  }

  return Math.min(
    context.x - bounds.left,
    bounds.right - context.x,
    context.y - bounds.top,
    bounds.bottom - context.y,
    context.z - bounds.front,
    bounds.back - context.z,
  );
}

function getShapeBounds(context: VolumeSeedCellContext): ShapeBounds | null {
  const width = Math.min(
    context.width,
    Math.max(2, numberValue(context.parameters, 'width')),
  );
  const height = Math.min(
    context.height,
    Math.max(2, numberValue(context.parameters, 'height')),
  );
  const depth = Math.min(
    context.depth,
    Math.max(2, numberValue(context.parameters, 'depth')),
  );
  const left = Math.floor(
    (context.width - width) / 2 +
    numberValue(context.parameters, 'xOffset'),
  );
  const top = Math.floor(
    (context.height - height) / 2 +
    numberValue(context.parameters, 'yOffset'),
  );
  const front = Math.floor(
    (context.depth - depth) / 2 +
    numberValue(context.parameters, 'zOffset'),
  );
  const right = left + width - 1;
  const bottom = top + height - 1;
  const back = front + depth - 1;

  if (
    right < 0 ||
    bottom < 0 ||
    back < 0 ||
    left >= context.width ||
    top >= context.height ||
    front >= context.depth
  ) {
    return null;
  }

  return {
    back,
    bottom,
    centerX: (left + right) * 0.5,
    centerY: (top + bottom) * 0.5,
    centerZ: (front + back) * 0.5,
    depth,
    front,
    height,
    left,
    radiusX: Math.max(0.5, (right - left) * 0.5),
    radiusY: Math.max(0.5, (bottom - top) * 0.5),
    radiusZ: Math.max(0.5, (back - front) * 0.5),
    right,
    top,
    width,
  };
}

type ShapeBounds = {
  back: number;
  bottom: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  depth: number;
  front: number;
  height: number;
  left: number;
  radiusX: number;
  radiusY: number;
  radiusZ: number;
  right: number;
  top: number;
  width: number;
};

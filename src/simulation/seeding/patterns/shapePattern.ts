import type { SeedCellContext, SeedParameter } from '../seedTypes';
import {
  centeredLayerCount,
  lineageSlotFromProgress,
  minGridSide,
  modulo,
  normalizeRangeProgress,
  numberParameter,
  numberValue,
} from './seedPatternMath';
import type { SeedPatternModule } from './seedPatternModule';
import {
  createWarpParameters,
  getSeedWarp,
  getSeedWarpOffset,
  hideWarpParameters,
  isSeedWarped,
  neighborSeedCellContext,
  WARP_NEIGHBOR_STEPS,
  type SeedWarp,
} from './seedWarp';

export const shapePattern: SeedPatternModule = {
  definition: {
    id: 'shape',
    name: 'Shape',
    description: 'A centered geometric shape with adjustable band thickness and gap, optionally warped.',
    stochastic: false,
    variantParameterId: 'shape',
    getParameters: (grid) => {
      const bandMax = centeredLayerCount(minGridSide(grid));

      return [
        shapeParameter(),
        numberParameter('thickness', 'Thickness', 1, 1, bandMax),
        numberParameter('gap', 'Gap', bandMax, 1, bandMax),
        ...createWarpParameters(),
      ];
    },
  },
  evaluateCell: (context) => {
    const warp = getSeedWarp(context);

    return warp ? isInWarpedShapeBand(context, warp) : evaluateShape(context);
  },
  // Lineages follow the unwarped shape.
  evaluateLineageSlot: evaluateShapeLineageSlot,
  getVisibleParameters: (_parameters, controls) => hideWarpParameters(controls),
  // A warped shape draws from the seed value.
  isStochastic: isSeedWarped,
};

function shapeParameter(): SeedParameter {
  return {
    type: 'select',
    id: 'shape',
    label: 'Shape',
    defaultValue: 'rectangle',
    options: [
      { value: 'rectangle', label: 'Rectangle' },
      { value: 'diamond', label: 'Diamond' },
      { value: 'ellipse', label: 'Ellipse' },
    ],
  };
}

function evaluateShape(context: SeedCellContext) {
  return getShapeBand(context)?.active ?? false;
}

// A warped shape shifts each cell's distance from the edge by the warp, so
// bands bend but keep their thickness. The shape first shrinks by the full
// warp amount, so outward bulges stay inside the region instead of being
// clipped flat by its edge. Where the warp changes faster than a cell per
// cell, a band's edge can pass between two cells without landing in either,
// so a cell also counts when a band lies between its distance and its right
// or lower neighbour's.
function isInWarpedShapeBand(context: SeedCellContext, warp: SeedWarp) {
  const shape = String(context.parameters.shape ?? 'rectangle');
  const thickness = Math.max(1, numberValue(context.parameters, 'thickness'));
  const gap = Math.max(1, numberValue(context.parameters, 'gap'));
  const bounds = getShapeBounds(context);
  const ownDistance = getShapeSignedInwardDistance(context, bounds, shape)
    - warp.amount
    + warp.offset;

  if (ownDistance >= 0 && modulo(Math.floor(ownDistance), thickness + gap) < thickness) {
    return true;
  }

  let low = ownDistance;
  let high = ownDistance;

  for (const [dx, dy] of WARP_NEIGHBOR_STEPS) {
    const neighbor = neighborSeedCellContext(context, dx, dy);
    const distance = getShapeSignedInwardDistance(neighbor, bounds, shape)
      - warp.amount
      + getSeedWarpOffset(neighbor, warp.amount);

    low = Math.min(low, distance);
    high = Math.max(high, distance);
  }

  return spansBandLayer(low, high, thickness, thickness + gap);
}

// Whether a band layer (index 0 or more, under `thickness` within each
// period) lies between the two distances. One period holds every layer kind.
function spansBandLayer(low: number, high: number, thickness: number, period: number) {
  if (high < 0) {
    return false;
  }

  const first = Math.floor(Math.max(0, low));
  const last = Math.min(Math.floor(high), first + period - 1);

  for (let layer = first; layer <= last; layer += 1) {
    if (modulo(layer, period) < thickness) {
      return true;
    }
  }

  return false;
}

function evaluateShapeLineageSlot(context: SeedCellContext, lineageCount: number) {
  const bounds = getShapeBounds(context);

  if (!bounds) {
    return 0;
  }

  const thickness = Math.max(1, numberValue(context.parameters, 'thickness'));
  const gap = Math.max(1, numberValue(context.parameters, 'gap'));
  const maxLayer = Math.floor((Math.min(bounds.width, bounds.height) - 1) / 2);

  if (maxLayer >= thickness + gap) {
    return evaluateNestedShapeLineageSlot(context, bounds, thickness + gap);
  }

  if (thickness > maxLayer) {
    return evaluateFilledShapeLineageSlot(context, bounds, lineageCount);
  }

  return evaluateShapeFrameLineageSlot(context, bounds, lineageCount);
}

function evaluateFilledShapeLineageSlot(
  context: SeedCellContext,
  bounds: ShapeBounds,
  lineageCount: number,
) {
  const shape = String(context.parameters.shape ?? 'rectangle');

  if (shape === 'rectangle') {
    return rectangleFillLineageSlot(context.localX, bounds, lineageCount);
  }

  const normalizedPoint = getNormalizedShapePoint(
    context.localX,
    context.localY,
    bounds,
    shape,
  );

  return lineageSlotFromProgress(
    angularProgress(normalizedPoint.x, normalizedPoint.y),
    lineageCount,
  );
}

function rectangleFillLineageSlot(
  localX: number,
  bounds: ShapeBounds,
  lineageCount: number,
) {
  if (localX >= bounds.left && localX <= bounds.right) {
    return lineageSlotFromProgress(
      normalizeRangeProgress(localX, bounds.left, bounds.right),
      lineageCount,
    );
  }

  const span = Math.max(1, bounds.right - bounds.left);

  return Math.floor(((localX - bounds.left) / span) * lineageCount);
}

function evaluateNestedShapeLineageSlot(
  context: SeedCellContext,
  bounds: ShapeBounds,
  period: number,
) {
  const shape = String(context.parameters.shape ?? 'rectangle');
  const signedInwardDistance = getShapeSignedInwardDistance(context, bounds, shape);

  return Math.floor(signedInwardDistance / period);
}

function evaluateShapeFrameLineageSlot(
  context: SeedCellContext,
  bounds: ShapeBounds,
  lineageCount: number,
) {
  const shape = String(context.parameters.shape ?? 'rectangle');

  if (shape === 'rectangle') {
    return lineageSlotFromProgress(
      rectanglePerimeterProgress(context.localX, context.localY, bounds),
      lineageCount,
    );
  }

  const point = getNormalizedShapePoint(
    context.localX,
    context.localY,
    bounds,
    shape,
  );
  const progress = shape === 'ellipse'
    ? angularProgress(point.x, point.y)
    : diamondPerimeterProgress(point.x, point.y);

  return lineageSlotFromProgress(progress, lineageCount);
}

function getShapeBand(context: ShapeDistanceContext) {
  const shape = String(context.parameters.shape ?? 'rectangle');
  const thickness = Math.max(1, numberValue(context.parameters, 'thickness'));
  const gap = Math.max(1, numberValue(context.parameters, 'gap'));
  const inwardDistance = shape === 'diamond'
    ? getDiamondInwardLayer(context)
    : getShapeInwardDistance(context);

  if (inwardDistance === null) {
    return null;
  }

  const layer = Math.floor(inwardDistance);
  const period = thickness + gap;

  return {
    active: modulo(layer, period) < thickness,
    index: Math.floor(layer / period),
  };
}

type ShapeDistanceContext = Pick<
  SeedCellContext,
  'localX' | 'localY' | 'boundsWidth' | 'boundsHeight' | 'parameters'
>;

type ShapeBoundsContext = Pick<
  SeedCellContext,
  'boundsWidth' | 'boundsHeight'
>;

type ShapeBounds = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
};

function getDiamondInwardLayer(context: ShapeDistanceContext) {
  const { localX, localY } = context;
  const bounds = getShapeBounds(context);

  if (!bounds || !isInsideDiamond(localX, localY, bounds, 0)) {
    return null;
  }

  const maxInset = Math.floor(Math.min(bounds.width, bounds.height) / 2);
  let low = 0;
  let high = maxInset;
  let inwardLayer = 0;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    if (isInsideDiamond(localX, localY, bounds, mid)) {
      inwardLayer = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return inwardLayer;
}

function getShapeInwardDistance(context: ShapeDistanceContext) {
  const { localX, localY } = context;
  const shape = String(context.parameters.shape ?? 'rectangle');
  const bounds = getShapeBounds(context);

  if (
    !bounds ||
    localX < bounds.left ||
    localX > bounds.right ||
    localY < bounds.top ||
    localY > bounds.bottom
  ) {
    return null;
  }

  if (shape === 'ellipse') {
    return getEllipseInwardDistance(
      localX,
      localY,
      bounds.left,
      bounds.right,
      bounds.top,
      bounds.bottom,
    );
  }

  return Math.min(
    localX - bounds.left,
    bounds.right - localX,
    localY - bounds.top,
    bounds.bottom - localY,
  );
}

function getShapeSignedInwardDistance(
  context: ShapeDistanceContext,
  bounds: ShapeBounds,
  shape: string,
) {
  if (shape === 'diamond') {
    const inwardLayer = getDiamondInwardLayer(context);

    if (inwardLayer !== null) {
      return inwardLayer;
    }

    const point = getNormalizedShapePoint(
      context.localX,
      context.localY,
      bounds,
      shape,
    );
    const { radiusX, radiusY } = getShapeRadii(bounds, shape);
    const normalizedDistance = Math.abs(point.x) + Math.abs(point.y);

    return (1 - normalizedDistance) * Math.min(radiusX, radiusY);
  }

  if (shape === 'ellipse') {
    return getEllipseSignedInwardDistance(
      context.localX,
      context.localY,
      bounds.left,
      bounds.right,
      bounds.top,
      bounds.bottom,
    );
  }

  return Math.min(
    context.localX - bounds.left,
    bounds.right - context.localX,
    context.localY - bounds.top,
    bounds.bottom - context.localY,
  );
}

function getShapeBounds({
  boundsWidth,
  boundsHeight,
}: ShapeBoundsContext): ShapeBounds {
  return {
    bottom: boundsHeight - 1,
    height: boundsHeight,
    left: 0,
    right: boundsWidth - 1,
    top: 0,
    width: boundsWidth,
  };
}

function getNormalizedShapePoint(
  localX: number,
  localY: number,
  bounds: ShapeBounds,
  shape: string,
) {
  const centerX = (bounds.left + bounds.right) * 0.5;
  const centerY = (bounds.top + bounds.bottom) * 0.5;
  const { radiusX, radiusY } = getShapeRadii(bounds, shape);

  return {
    x: (localX - centerX) / radiusX,
    y: (localY - centerY) / radiusY,
  };
}

function getShapeRadii(bounds: ShapeBounds, shape: string) {
  return {
    radiusX: shape === 'diamond' && bounds.width <= 2
      ? bounds.width * 0.5
      : Math.max(0.5, (bounds.right - bounds.left) * 0.5),
    radiusY: shape === 'diamond' && bounds.height <= 2
      ? bounds.height * 0.5
      : Math.max(0.5, (bounds.bottom - bounds.top) * 0.5),
  };
}

function angularProgress(x: number, y: number) {
  if (Math.hypot(x, y) < 0.0001) {
    return 0;
  }

  return modulo(Math.atan2(x, -y), Math.PI * 2) / (Math.PI * 2);
}

function diamondPerimeterProgress(x: number, y: number) {
  const scale = Math.abs(x) + Math.abs(y);

  if (scale < 0.0001) {
    return 0;
  }

  const perimeterX = x / scale;
  const perimeterY = y / scale;
  let distance: number;

  if (perimeterX >= 0 && perimeterY <= 0) {
    distance = perimeterX;
  } else if (perimeterX >= 0) {
    distance = 1 + perimeterY;
  } else if (perimeterY >= 0) {
    distance = 2 - perimeterX;
  } else {
    distance = 3 - perimeterY;
  }

  return distance / 4;
}

function rectanglePerimeterProgress(
  localX: number,
  localY: number,
  bounds: ShapeBounds,
) {
  const horizontalLength = bounds.width - 1;
  const verticalLength = bounds.height - 1;
  const perimeterLength = 2 * (horizontalLength + verticalLength);

  if (perimeterLength <= 0) {
    return 0;
  }

  const distances = [
    localY - bounds.top,
    bounds.right - localX,
    bounds.bottom - localY,
    localX - bounds.left,
  ];
  const nearestSide = distances.indexOf(Math.min(...distances));
  let distance = localX - bounds.left;

  if (nearestSide === 1) {
    distance = horizontalLength + localY - bounds.top;
  } else if (nearestSide === 2) {
    distance = horizontalLength + verticalLength + bounds.right - localX;
  } else if (nearestSide === 3) {
    distance = 2 * horizontalLength + verticalLength + bounds.bottom - localY;
  }

  return modulo(distance, perimeterLength) / perimeterLength;
}

function isInsideDiamond(localX: number, localY: number, bounds: ShapeBounds, inset: number) {
  const left = bounds.left + inset;
  const right = bounds.right - inset;
  const top = bounds.top + inset;
  const bottom = bounds.bottom - inset;

  if (localX < left || localX > right || localY < top || localY > bottom) {
    return false;
  }

  const width = right - left + 1;
  const height = bottom - top + 1;
  const radiusX = width <= 2 ? width * 0.5 : (width - 1) * 0.5;
  const radiusY = height <= 2 ? height * 0.5 : (height - 1) * 0.5;
  const centerX = (left + right) * 0.5;
  const centerY = (top + bottom) * 0.5;
  const normalizedDistance =
    Math.abs(localX - centerX) / Math.max(0.5, radiusX) +
    Math.abs(localY - centerY) / Math.max(0.5, radiusY);

  return normalizedDistance <= 1 + 0.001;
}

function getEllipseInwardDistance(
  localX: number,
  localY: number,
  left: number,
  right: number,
  top: number,
  bottom: number,
) {
  const signedDistance = getEllipseSignedInwardDistance(
    localX,
    localY,
    left,
    right,
    top,
    bottom,
  );

  return signedDistance < 0 ? null : signedDistance;
}

function getEllipseSignedInwardDistance(
  localX: number,
  localY: number,
  left: number,
  right: number,
  top: number,
  bottom: number,
) {
  const radiusX = Math.max(0.5, (right - left) / 2);
  const radiusY = Math.max(0.5, (bottom - top) / 2);
  const centerX = (left + right) / 2;
  const centerY = (top + bottom) / 2;
  const normalizedDistance = Math.hypot(
    (localX - centerX) / radiusX,
    (localY - centerY) / radiusY,
  );

  return (1 - normalizedDistance) * Math.min(radiusX, radiusY);
}

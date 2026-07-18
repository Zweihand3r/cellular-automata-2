import {
  CELL_STATE_ALIVE_BYTE,
  CELL_STATE_DEAD_BYTE,
  isAliveCellStateByte,
} from './cellState';

export type CanvasTransformType = 'invert' | 'flip-x' | 'flip-y';

export type CanvasTransformBounds = {
  endX: number;
  endY: number;
  startX: number;
  startY: number;
};

export function canvasTransformToUniform(transformType: CanvasTransformType) {
  switch (transformType) {
    case 'flip-x':
      return 1;
    case 'flip-y':
      return 2;
    case 'invert':
    default:
      return 0;
  }
}

export function applySeedDataTransforms({
  ageBytes,
  bounds,
  data,
  lineageByte,
  transforms,
  width,
}: {
  ageBytes: [number, number];
  bounds: CanvasTransformBounds;
  data: Uint8Array;
  lineageByte: number;
  transforms?: CanvasTransformType[];
  width: number;
}) {
  if (!transforms?.length) {
    return data;
  }

  let transformed = data;

  for (const transform of transforms) {
    transformed = applySeedDataTransform({
      ageBytes,
      bounds,
      data: transformed,
      lineageByte,
      transform,
      width,
    });
  }

  return transformed;
}

function applySeedDataTransform({
  ageBytes,
  bounds,
  data,
  lineageByte,
  transform,
  width,
}: {
  ageBytes: [number, number];
  bounds: CanvasTransformBounds;
  data: Uint8Array;
  lineageByte: number;
  transform: CanvasTransformType;
  width: number;
}) {
  if (transform === 'invert') {
    return invertSeedData(data, ageBytes, lineageByte, width, bounds);
  }

  return flipSeedData(data, width, bounds, transform);
}

function invertSeedData(
  data: Uint8Array,
  ageBytes: [number, number],
  lineageByte: number,
  width: number,
  bounds: CanvasTransformBounds,
) {
  const transformed = new Uint8Array(data);

  for (let y = bounds.startY; y < bounds.endY; y += 1) {
    for (let x = bounds.startX; x < bounds.endX; x += 1) {
      const index = (y * width + x) * 4;
      const alive = isAliveCellStateByte(data[index]);

      if (alive) {
        transformed[index] = CELL_STATE_DEAD_BYTE;
        transformed[index + 1] = 0;
        transformed[index + 2] = 0;
        transformed[index + 3] = 0;
        continue;
      }

      transformed[index] = CELL_STATE_ALIVE_BYTE;
      transformed[index + 1] = ageBytes[0];
      transformed[index + 2] = ageBytes[1];
      transformed[index + 3] = lineageByte;
    }
  }

  return transformed;
}

function flipSeedData(
  data: Uint8Array,
  width: number,
  bounds: CanvasTransformBounds,
  transform: Exclude<CanvasTransformType, 'invert'>,
) {
  const transformed = new Uint8Array(data);

  for (let y = bounds.startY; y < bounds.endY; y += 1) {
    for (let x = bounds.startX; x < bounds.endX; x += 1) {
      const sourceX = transform === 'flip-x'
        ? bounds.startX + bounds.endX - 1 - x
        : x;
      const sourceY = transform === 'flip-y'
        ? bounds.startY + bounds.endY - 1 - y
        : y;
      const sourceIndex = (sourceY * width + sourceX) * 4;
      const targetIndex = (y * width + x) * 4;

      transformed[targetIndex] = data[sourceIndex];
      transformed[targetIndex + 1] = data[sourceIndex + 1];
      transformed[targetIndex + 2] = data[sourceIndex + 2];
      transformed[targetIndex + 3] = data[sourceIndex + 3];
    }
  }

  return transformed;
}

import type { CanvasTransformType } from '../canvasTransforms';
import { clamp, lerp } from '../../utilities/numberUtils';
import type { SeedAgeStampMode } from '../../constants/seedOptions';
import { randomFromSeed } from './seedRandom';

const AGE_RANDOM_SALT = 0x616765;

export type SeedAgeStampContext = {
  ageStep: number;
  boundsHeight: number;
  boundsWidth: number;
  localX: number;
  localY: number;
  mode: SeedAgeStampMode;
  seedValue: string;
};

export function evaluateSeedAgeStamp({
  ageStep,
  boundsHeight,
  boundsWidth,
  localX,
  localY,
  mode,
  seedValue,
}: SeedAgeStampContext) {
  if (mode === 'none') {
    return ageStep;
  }

  const normalizedX = normalizeCoordinate(localX, boundsWidth);
  const normalizedY = normalizeCoordinate(localY, boundsHeight);
  let progress: number;

  switch (mode) {
    case 'random':
      progress = randomFromSeed(seedValue, localX, localY, AGE_RANDOM_SALT);
      break;
    case 'horizontal':
      progress = normalizedX;
      break;
    case 'vertical':
      progress = normalizedY;
      break;
    case 'diagonal':
      progress = (normalizedX + normalizedY) * 0.5;
      break;
    case 'radial':
      progress = radialProgress(localX, localY, boundsWidth, boundsHeight);
      break;
    default:
      progress = 0;
  }

  return lerp(ageStep, 1, clamp(progress, 0, 1));
}

export function mapSeedAgeStampCoordinates({
  endX,
  endY,
  startX,
  startY,
  transforms,
  x,
  y,
}: {
  endX: number;
  endY: number;
  startX: number;
  startY: number;
  transforms?: CanvasTransformType[];
  x: number;
  y: number;
}) {
  let mappedX = x;
  let mappedY = y;

  for (const transform of transforms ?? []) {
    if (transform === 'flip-x') {
      mappedX = startX + endX - 1 - mappedX;
    } else if (transform === 'flip-y') {
      mappedY = startY + endY - 1 - mappedY;
    }
  }

  return { x: mappedX, y: mappedY };
}

function normalizeCoordinate(coordinate: number, size: number) {
  return size <= 1 ? 0 : coordinate / (size - 1);
}

function radialProgress(
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const centerX = (width - 1) * 0.5;
  const centerY = (height - 1) * 0.5;
  const maxDistance = Math.hypot(centerX, centerY);

  if (maxDistance === 0) {
    return 0;
  }

  return Math.hypot(x - centerX, y - centerY) / maxDistance;
}

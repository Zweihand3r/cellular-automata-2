import type {
  SeedAgeStampMode,
  SeedAgeStampRamp,
} from '../../../constants/seedOptions';
import {
  ageNoiseFeatureSize,
  angularProgress,
  patternStepProgress,
  phaseFromSeedAgeProgress,
  shapeSeedAgeProgress,
} from '../../seeding/seedAgeStamp';
import { smoothVolumeNoise } from './patterns/noiseVolumeSeedPattern';
import { randomFromVolumeSeed } from './volumeSeedRandom';

const VOLUME_AGE_RANDOM_SALT = 0x616765;
const VOLUME_AGE_NOISE_SALT = 0x6e6f6973;

export function evaluateVolumeSeedAgeStamp({
  ageStep,
  depth,
  height,
  mode,
  patternStep,
  ramp,
  seedValue,
  width,
  x,
  y,
  z,
}: {
  ageStep: number;
  depth: number;
  height: number;
  mode: SeedAgeStampMode;
  // The cell's lineage-slot feature index, evaluated only for Follow mode.
  patternStep?: (stepCount: number) => number;
  ramp: SeedAgeStampRamp;
  seedValue: string;
  width: number;
  x: number;
  y: number;
  z: number;
}) {
  if (mode === 'none') {
    return ageStep;
  }

  const normalizedX = normalizeCoordinate(x, width);
  const normalizedY = normalizeCoordinate(y, height);
  const normalizedZ = normalizeCoordinate(z, depth);
  let progress: number;

  switch (mode) {
    case 'random':
      progress = randomFromVolumeSeed(
        seedValue,
        x,
        y,
        z,
        VOLUME_AGE_RANDOM_SALT,
      );
      break;
    case 'smooth-noise': {
      const featureSize = ageNoiseFeatureSize(Math.min(width, height, depth));

      progress = smoothVolumeNoise(
        seedValue,
        x / featureSize,
        y / featureSize,
        z / featureSize,
        VOLUME_AGE_NOISE_SALT,
      );
      break;
    }
    case 'horizontal':
      progress = normalizedX;
      break;
    case 'vertical':
      progress = normalizedY;
      break;
    case 'diagonal':
      progress = (normalizedX + normalizedY + normalizedZ) / 3;
      break;
    case 'radial':
      progress = radialProgress(x, y, z, width, height, depth);
      break;
    // Turns around the vertical (y) axis.
    case 'angular':
      progress = angularProgress(
        x - (width - 1) * 0.5,
        z - (depth - 1) * 0.5,
      );
      break;
    case 'pattern':
      progress = patternStepProgress(patternStep);
      break;
    default:
      progress = 0;
  }

  return phaseFromSeedAgeProgress(
    ageStep,
    shapeSeedAgeProgress(progress, ramp),
  );
}

function normalizeCoordinate(coordinate: number, size: number) {
  return size <= 1 ? 0 : coordinate / (size - 1);
}

function radialProgress(
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
) {
  const centerX = (width - 1) * 0.5;
  const centerY = (height - 1) * 0.5;
  const centerZ = (depth - 1) * 0.5;
  const maxDistance = Math.hypot(centerX, centerY, centerZ);

  if (maxDistance === 0) {
    return 0;
  }

  return Math.hypot(
    x - centerX,
    y - centerY,
    z - centerZ,
  ) / maxDistance;
}

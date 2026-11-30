import { clamp, lerp } from '../../utilities/numberUtils';
import {
  SEED_AGE_STAMP_RANGE_RANGE,
  SEED_AGE_STAMP_REPEATS_RANGE,
  type SeedAgeStampMode,
  type SeedAgeStampRamp,
} from '../../constants/seedOptions';
import { smoothSeedNoise } from './patterns/seedNoise';
import { randomFromSeed } from './seedRandom';

const AGE_RANDOM_SALT = 0x616765;
const AGE_NOISE_SALT = 0x6e6f6973;
// Smooth noise blobs are about this share of the area's shorter side.
const AGE_NOISE_FEATURE_SHARE = 0.25;
// Follow mode gives a pattern's features (bands, rings, spokes, levels, or
// fixed-pattern copies) this many evenly spaced ages, cycling, so a looped
// Age wraps from the last step to the first without a seam.
export const SEED_AGE_STAMP_PATTERN_STEPS = 8;
const TAU = Math.PI * 2;

export type SeedAgeStampContext = {
  ageStep: number;
  boundsHeight: number;
  boundsWidth: number;
  localX: number;
  localY: number;
  mode: SeedAgeStampMode;
  // The cell's feature index for Follow mode (a lineage-slot evaluation
  // over the pattern steps), evaluated only in that mode.
  patternStep?: (stepCount: number) => number;
  ramp: SeedAgeStampRamp;
  seedValue: string;
};

export function evaluateSeedAgeStamp({
  ageStep,
  boundsHeight,
  boundsWidth,
  localX,
  localY,
  mode,
  patternStep,
  ramp,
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
    case 'smooth-noise': {
      const featureSize = ageNoiseFeatureSize(Math.min(boundsWidth, boundsHeight));

      progress = smoothSeedNoise(
        seedValue,
        localX / featureSize,
        localY / featureSize,
        AGE_NOISE_SALT,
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
      progress = (normalizedX + normalizedY) * 0.5;
      break;
    case 'radial':
      progress = radialProgress(localX, localY, boundsWidth, boundsHeight);
      break;
    case 'angular':
      progress = angularProgress(
        localX - (boundsWidth - 1) * 0.5,
        localY - (boundsHeight - 1) * 0.5,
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

export function phaseFromSeedAgeProgress(
  ageStep: number,
  progress: number,
) {
  return lerp(ageStep, 1, clamp(progress, 0, 1));
}

// Applies the stamp's ramp settings to a 0-1 progress. Each repeat restarts
// at newborn, so under a looped Age the sawtooth wraps without a seam: the
// top of one repeat and the start of the next are one Age step apart. The
// default ramp returns the progress unchanged.
export function shapeSeedAgeProgress(
  progress: number,
  ramp: SeedAgeStampRamp,
) {
  const directed = ramp.reverse ? 1 - progress : progress;
  const repeated = ramp.repeats > 1
    ? fract(directed * ramp.repeats)
    : directed;

  return repeated * (ramp.range / 100);
}

// Whether Reverse and Repeats change a mode: every stamp but Noise, which
// has no direction or spatial repeat (Range applies to all).
export function seedAgeStampUsesRampShape(mode: SeedAgeStampMode) {
  return mode !== 'none' && mode !== 'random';
}

// Whether a mode draws its ages from the seed value.
export function seedAgeStampUsesSeedValue(mode: SeedAgeStampMode) {
  return mode === 'random' || mode === 'smooth-noise';
}

// Smooth noise's feature size in cells for an area's shorter side.
export function ageNoiseFeatureSize(shorterSide: number) {
  return Math.max(2, shorterSide * AGE_NOISE_FEATURE_SHARE);
}

// A 0-1 turn counterclockwise from the positive x axis; the centre is 0.
export function angularProgress(offsetX: number, offsetY: number) {
  if (offsetX === 0 && offsetY === 0) {
    return 0;
  }

  return fract(Math.atan2(offsetY, offsetX) / TAU);
}

export function patternStepProgress(
  patternStep: ((stepCount: number) => number) | undefined,
) {
  if (!patternStep) {
    return 0;
  }

  const steps = SEED_AGE_STAMP_PATTERN_STEPS;
  const step = patternStep(steps);

  return (((step % steps) + steps) % steps) / steps;
}

export function clampSeedAgeStampRamp(
  ramp: SeedAgeStampRamp,
): SeedAgeStampRamp {
  return {
    range: clampRounded(ramp.range, SEED_AGE_STAMP_RANGE_RANGE),
    repeats: clampRounded(ramp.repeats, SEED_AGE_STAMP_REPEATS_RANGE),
    reverse: ramp.reverse,
  };
}

function clampRounded(
  value: number,
  [min, max]: readonly [number, number],
) {
  return Number.isFinite(value) ? clamp(Math.round(value), min, max) : max;
}

function fract(value: number) {
  return value - Math.floor(value);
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

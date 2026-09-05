import type {
  AgeGradientStop,
  GradientDistributionPresetId,
} from '../constants/visualPresets';
import { choose } from '../utilities/randomUtils';
import { createGradientStopsWithRandomDistribution } from './gradientDistributionGenerator';

export const DIRECTIONAL_FAMILY_VARIANTS = [
  'dual-rise',
  'dual-fall',
  'rise-fall',
  'fall-rise',
] as const;

export type DirectionalFamilyVariant =
  (typeof DIRECTIONAL_FAMILY_VARIANTS)[number];

export function chooseDirectionalFamilyVariant(): DirectionalFamilyVariant {
  return choose(DIRECTIONAL_FAMILY_VARIANTS);
}

export function createDirectionalGradientStops(
  riseColors: string[],
  forward: boolean,
) {
  return createGradientStopsWithRandomDistribution(
    orientColorPath(riseColors, forward),
    getDirectionalDistributionOptions(forward),
  );
}

export function createDirectionalFamilyGradientStops(
  ageRiseColors: string[],
  trailRiseColors: string[],
  variant: DirectionalFamilyVariant,
): { age: AgeGradientStop[]; trails: AgeGradientStop[] } {
  return {
    age: createDirectionalGradientStops(
      ageRiseColors,
      isDirectionalPathForward(variant, 'age'),
    ),
    trails: createDirectionalGradientStops(
      trailRiseColors,
      isDirectionalPathForward(variant, 'trails'),
    ),
  };
}

export function createDivergenceGradientStops(
  colors: string[],
  split: boolean,
) {
  return createGradientStopsWithRandomDistribution(
    orientColorPath(colors, split),
    split
      ? ['bloom', 'even', 'hold-start']
      : ['comet', 'even', 'hold-end'],
  );
}

export function orientColorPath(colors: string[], forward: boolean) {
  return forward ? colors : [...colors].reverse();
}

function getDirectionalDistributionOptions(
  forward: boolean,
): readonly GradientDistributionPresetId[] {
  return forward
    ? ['bloom', 'hold-start', 'even']
    : ['comet', 'hold-end', 'even'];
}

function isDirectionalPathForward(
  variant: DirectionalFamilyVariant,
  layer: 'age' | 'trails',
) {
  return layer === 'age'
    ? variant === 'dual-rise' || variant === 'rise-fall'
    : variant === 'dual-rise' || variant === 'fall-rise';
}

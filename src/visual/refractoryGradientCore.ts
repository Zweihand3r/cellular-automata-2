import type { AgeGradientStop } from '../constants/visualPresets';
import type { TrailOnset } from '../constants/visualLayers';
import { getRefractoryTrailPhase } from '../simulation/cellPhase';
import { getRefractoryStateCount } from '../simulation/rules/ruleStateCount';
import {
  getContrastRatio,
  hslToHex,
  mixHexColors,
  parseHexColor,
} from '../utilities/colorUtils';
import { sampleGradientColor } from '../utilities/gradientUtils';
import { clamp } from '../utilities/numberUtils';
import { createColorContext } from '../utilities/paletteUtils';

export type RefractoryGradientContextOptions = {
  ageGradientStops: AgeGradientStop[];
  monoColor: string;
  stateCount: number;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
};

export type VisibleColorOptions = {
  darkBackgroundLightness: number;
  lightBackgroundLightness: number;
  minimumContrast: number;
  minimumSaturation: number;
};

const DEFAULT_PREFLIGHT_REFRACTORY_STATES = 5;

export function resolveRefractoryGradientEndpoints(
  options: RefractoryGradientContextOptions,
) {
  const ageExitColor = sampleGradientColor(options.ageGradientStops, 100);
  const trailPhase = getRefractoryTrailPhase({
    refractoryState: 1,
    stateCount: options.stateCount,
    trailLength: options.trailLength,
    trailLoop: options.trailLoop,
    trailOnset: options.trailOnset,
  });

  return {
    entryColorCandidate: mixHexColors(
      options.monoColor,
      ageExitColor,
      0.62,
    ),
    // Match the hidden Trails phase at R=1 so the gradients meet at release.
    exitColor: sampleGradientColor(
      options.trailGradientStops,
      trailPhase * 100,
    ),
  };
}

export function getRefractoryGradientStopCount(
  stateCount: number,
  maximumStopCount: number,
) {
  const refractoryStates = getRefractoryStateCount(stateCount);
  const structuralStates = refractoryStates > 0
    ? refractoryStates
    : DEFAULT_PREFLIGHT_REFRACTORY_STATES;

  return clamp(structuralStates, 2, maximumStopCount);
}

export function ensureVisibleHslColor(
  color: string,
  backgroundColor: string,
  options: VisibleColorOptions,
) {
  if (
    getContrastRatio(
      parseHexColor(color),
      parseHexColor(backgroundColor),
    ) >= options.minimumContrast
  ) {
    return color;
  }

  const colorContext = createColorContext(color);
  const background = createColorContext(backgroundColor);

  return hslToHex(
    colorContext.hsl.hue,
    Math.max(options.minimumSaturation, colorContext.hsl.saturation),
    background.isLight
      ? options.lightBackgroundLightness
      : options.darkBackgroundLightness,
  );
}

// The swatch nearest a hue, passing over the path's own ends while others
// are left.
export function pickSwatchNearHue(
  swatches: readonly string[],
  hue: number,
  ends: readonly string[],
) {
  const endColors = new Set(ends.map((color) => color.toLowerCase()));
  const inner = swatches.filter((color) => !endColors.has(color.toLowerCase()));
  const candidates = inner.length > 0 ? inner : swatches;

  return candidates.reduce((nearest, color) => (
    getHueDistance(color, hue) < getHueDistance(nearest, hue) ? color : nearest
  ));
}

export function resampleColorPath(colors: string[], count: number) {
  if (colors.length === count) {
    return colors;
  }

  return Array.from({ length: count }, (_, index) => {
    const pathPosition = index / (count - 1) * (colors.length - 1);
    const leftIndex = Math.floor(pathPosition);
    const rightIndex = Math.min(colors.length - 1, leftIndex + 1);

    return mixHexColors(
      colors[leftIndex],
      colors[rightIndex],
      pathPosition - leftIndex,
    );
  });
}

function getHueDistance(color: string, hue: number) {
  const delta = Math.abs(createColorContext(color).hsl.hue - hue) % 360;

  return Math.min(delta, 360 - delta);
}

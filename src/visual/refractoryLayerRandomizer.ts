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
import {
  sampleGradientColor,
  stopsFromColors,
} from '../utilities/gradientUtils';
import { clamp } from '../utilities/numberUtils';
import { createColorContext } from '../utilities/paletteUtils';
import {
  pickWeighted,
  randomInteger,
  type WeightedOption,
} from '../utilities/randomUtils';

export type RefractoryLayerStyleId = 'flow' | 'fade' | 'stain';
export type RefractoryLayerStyleSelection = 'any' | RefractoryLayerStyleId;

export type RefractoryLayerStyleOption = {
  id: RefractoryLayerStyleId;
  label: string;
};

export type RefractoryLayerGradientOptions = {
  ageGradientStops: AgeGradientStop[];
  backgroundColor: string;
  monoColor: string;
  stateCount: number;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
  style?: RefractoryLayerStyleId;
};

export type RefractoryLayerStopColorsOptions =
  RefractoryLayerGradientOptions & {
    stops: AgeGradientStop[];
  };

export type RandomRefractoryLayerGradient = {
  refractoryGradientStops: AgeGradientStop[];
};

export const REFRACTORY_LAYER_STYLES: RefractoryLayerStyleOption[] = [
  { id: 'flow', label: 'Flow' },
  { id: 'fade', label: 'Fade' },
  { id: 'stain', label: 'Stain' },
];

const DEFAULT_PREFLIGHT_REFRACTORY_STATES = 5;
const WEIGHTED_LAYER_STYLES: Array<
  WeightedOption<RefractoryLayerStyleId>
> = [
  { value: 'flow', weight: 0.42 },
  { value: 'fade', weight: 0.33 },
  { value: 'stain', weight: 0.25 },
];

export function createRandomRefractoryLayerGradient(
  options: RefractoryLayerGradientOptions,
): RandomRefractoryLayerGradient {
  const stopCount = getStopCount(options.stateCount);
  const colors = createContextualSequence(options, stopCount);

  return {
    refractoryGradientStops: stopsFromColors(
      colors,
      colors.map((_, index) => (
        Math.round(index / (colors.length - 1) * 100)
      )),
    ),
  };
}

export function createRandomRefractoryLayerGradientStopColors({
  stops,
  ...options
}: RefractoryLayerStopColorsOptions): AgeGradientStop[] {
  if (stops.length === 0) {
    return [];
  }

  const sequence = createContextualSequence(
    options,
    Math.max(2, stops.length),
  );
  const sequenceStops = stopsFromColors(
    sequence,
    sequence.map((_, index) => (
      Math.round(index / (sequence.length - 1) * 100)
    )),
  );

  return stops.map((stop) => ({
    ...stop,
    color: sampleGradientColor(sequenceStops, stop.position),
  }));
}

function createContextualSequence(
  options: RefractoryLayerGradientOptions,
  count: number,
) {
  const { entryColor, exitColor } = resolveAnchors(options);
  const style = options.style ?? pickWeighted(WEIGHTED_LAYER_STYLES);
  const anchors = createStyleAnchors(
    style,
    entryColor,
    exitColor,
    options.backgroundColor,
  );

  return resampleColors(anchors, count);
}

function resolveAnchors(options: RefractoryLayerGradientOptions) {
  const ageExitColor = sampleGradientColor(
    options.ageGradientStops,
    100,
  );
  const entryColor = ensureEntryContrast(
    mixHexColors(options.monoColor, ageExitColor, 0.62),
    options.backgroundColor,
  );
  const trailPhase = getRefractoryTrailPhase({
    refractoryState: 1,
    stateCount: options.stateCount,
    trailLength: options.trailLength,
    trailLoop: options.trailLoop,
    trailOnset: options.trailOnset,
  });

  return {
    entryColor,
    exitColor: sampleGradientColor(
      options.trailGradientStops,
      trailPhase * 100,
    ),
  };
}

function createStyleAnchors(
  style: RefractoryLayerStyleId,
  entryColor: string,
  exitColor: string,
  backgroundColor: string,
) {
  const residue = mixHexColors(
    backgroundColor,
    mixHexColors(entryColor, exitColor, 0.5),
    0.18,
  );

  switch (style) {
    case 'fade':
      return [
        entryColor,
        mixHexColors(entryColor, residue, 0.72),
        residue,
        exitColor,
      ];
    case 'stain':
      return [
        entryColor,
        mixHexColors(entryColor, residue, 0.68),
        mixHexColors(residue, exitColor, 0.12),
        mixHexColors(residue, exitColor, 0.26),
        exitColor,
      ];
    case 'flow': {
      const entry = createColorContext(entryColor);
      const exit = createColorContext(exitColor);
      const detourHue = interpolateHue(
        entry.hsl.hue,
        exit.hsl.hue,
        0.5,
      ) + randomInteger(-18, 18);
      const detour = hslToHex(
        detourHue,
        clamp(
          (entry.hsl.saturation + exit.hsl.saturation) / 2,
          28,
          88,
        ),
        clamp(
          (entry.hsl.lightness + exit.hsl.lightness) / 2,
          18,
          82,
        ),
      );

      return [
        entryColor,
        mixHexColors(entryColor, detour, 0.58),
        mixHexColors(detour, exitColor, 0.58),
        exitColor,
      ];
    }
  }
}

function getStopCount(stateCount: number) {
  const refractoryStates = getRefractoryStateCount(stateCount);
  const structuralStates = refractoryStates > 0
    ? refractoryStates
    : DEFAULT_PREFLIGHT_REFRACTORY_STATES;

  return clamp(structuralStates, 2, 7);
}

function ensureEntryContrast(
  color: string,
  backgroundColor: string,
) {
  if (
    getContrastRatio(
      parseHexColor(color),
      parseHexColor(backgroundColor),
    ) >= 2.2
  ) {
    return color;
  }

  const colorContext = createColorContext(color);
  const background = createColorContext(backgroundColor);

  return hslToHex(
    colorContext.hsl.hue,
    Math.max(48, colorContext.hsl.saturation),
    background.isLight ? 18 : 82,
  );
}

function resampleColors(colors: string[], count: number) {
  if (colors.length === count) {
    return colors;
  }

  const source = stopsFromColors(
    colors,
    colors.map((_, index) => (
      index / (colors.length - 1) * 100
    )),
  );

  return Array.from({ length: count }, (_, index) => (
    sampleGradientColor(source, index / (count - 1) * 100)
  ));
}

function interpolateHue(
  from: number,
  to: number,
  progress: number,
) {
  const delta = ((to - from + 540) % 360) - 180;

  return from + delta * progress;
}

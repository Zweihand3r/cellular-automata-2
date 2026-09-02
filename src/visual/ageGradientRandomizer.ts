import {
  MAX_AGE_GRADIENT_STOPS,
  applyGradientTimingPreset,
  type AgeGradientStyleId,
  type AgeGradientStop,
  type GradientTimingPresetId,
} from '../constants/visualPresets';
import { hslToHex } from '../utilities/colorUtils';
import { createJitteredPositions, normalizeGradientStops } from '../utilities/gradientUtils';
import { clamp, lerp } from '../utilities/numberUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import { choose, pickWeighted, randomInteger, rollChance, type WeightedOption } from '../utilities/randomUtils';
import {
  createPulsingGradientStops,
  PULSING_GRADIENT_TOPOLOGIES,
} from './pulsingGradientGenerator';

export type RandomAgeGradient = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
};

export type RandomAgeGradientOptions = {
  style?: AgeGradientStyleId;
  backgroundColor: string;
};

export type RandomAgeGradientStopColorsOptions = {
  backgroundColor: string;
  stops: AgeGradientStop[];
};

const WEIGHTED_STYLES: Array<WeightedOption<AgeGradientStyleId>> = [
  { value: 'pulse', weight: 0.35 },
  { value: 'flow', weight: 0.25 },
  { value: 'rise', weight: 0.2 },
  { value: 'flare', weight: 0.2 },
];

export function createRandomAgeGradient({
  style = pickWeightedStyle(),
  backgroundColor,
}: RandomAgeGradientOptions): RandomAgeGradient {
  const background = createColorContext(backgroundColor);

  switch (style) {
    case 'pulse':
      return createPulseGradient(background);
    case 'flow':
      return createFlowGradient(background);
    case 'rise':
      return createRiseGradient(background);
    case 'flare':
      return createFlareGradient(background);
  }
}

export function createRandomAgeGradientStopColors({
  backgroundColor,
  stops,
}: RandomAgeGradientStopColorsOptions) {
  const background = createColorContext(backgroundColor);
  const edgeStopsMatchBackground = stops.length > 2 && rollChance(0.55);

  return stops.map((stop, index) => {
    const isEdgeStop = index === 0 || index === stops.length - 1;
    const color =
      isEdgeStop && edgeStopsMatchBackground
        ? createNearBackgroundColor(background)
        : createAccentColor(background, index, index % 2 === 0 ? 'high' : 'medium');

    return {
      ...stop,
      color,
    };
  });
}

function createPulseGradient(background: ColorContext): RandomAgeGradient {
  const topology = choose(PULSING_GRADIENT_TOPOLOGIES);

  return {
    ageGradientStops: createPulsingGradientStops({
      backgroundColor: background.hex,
      createAccentColor: (index) => createAccentColor(background, index),
      topology,
    }),
    ageLength: randomInteger(48, 140),
    ageLoop: true,
  };
}

function createFlowGradient(background: ColorContext): RandomAgeGradient {
  const stopCount = randomInteger(4, 6);
  const positions = createJitteredPositions(stopCount, 7);
  const baseColor = createNearBackgroundColor(background);

  const stops = positions.map((position, index) => {
    if (index === 0 || index === positions.length - 1) {
      return { color: baseColor, position };
    }

    return {
      color: createAccentColor(background, index, 'medium'),
      position,
    };
  });

  return {
    ageGradientStops: applyRandomTimingPreset(normalizeGradientStops(stops, MAX_AGE_GRADIENT_STOPS), 'flow'),
    ageLength: randomInteger(120, 240),
    ageLoop: true,
  };
}

function createRiseGradient(background: ColorContext): RandomAgeGradient {
  const stopCount = randomInteger(4, 6);
  const positions = createJitteredPositions(stopCount, 6);
  const targetHue = pickPaletteHue(background, 0);
  const startColor = createNearBackgroundColor(background);

  const stops = positions.map((position, index) => {
    if (index === 0) {
      return { color: startColor, position };
    }

    const progress = index / (positions.length - 1);

    return {
      color: hslToHex(
        lerp(background.paletteHue, targetHue, progress),
        lerp(Math.max(background.hsl.saturation, 42), randomInteger(78, 100), progress),
        lerp(
          background.isLight ? randomInteger(44, 56) : randomInteger(18, 30),
          background.isLight ? randomInteger(18, 38) : randomInteger(72, 94),
          progress,
        ),
      ),
      position,
    };
  });

  return {
    ageGradientStops: applyRandomTimingPreset(normalizeGradientStops(stops, MAX_AGE_GRADIENT_STOPS), 'rise'),
    ageLength: randomInteger(160, 255),
    ageLoop: false,
  };
}

function createFlareGradient(background: ColorContext): RandomAgeGradient {
  const stopCount = randomInteger(3, 5);
  const positions = createJitteredPositions(stopCount, 8);
  const startHue = pickPaletteHue(background, 0);

  const stops = positions.map((position, index) => {
    if (index === positions.length - 1) {
      return { color: background.hex, position };
    }

    const progress = index / (positions.length - 1);

    return {
      color: hslToHex(
        lerp(startHue, background.hsl.hue, progress),
        lerp(randomInteger(72, 100), background.hsl.saturation, progress),
        lerp(background.isLight ? randomInteger(18, 38) : randomInteger(76, 94), background.hsl.lightness, progress),
      ),
      position,
    };
  });

  return {
    ageGradientStops: applyRandomTimingPreset(normalizeGradientStops(stops, MAX_AGE_GRADIENT_STOPS), 'flare'),
    ageLength: randomInteger(100, 255),
    ageLoop: false,
  };
}

function createAccentColor(
  background: ColorContext,
  index: number,
  intensity: 'high' | 'medium' = 'high',
) {
  const saturation = intensity === 'high' ? randomInteger(78, 100) : randomInteger(62, 92);
  const lightness = background.isLight
    ? randomInteger(18, intensity === 'high' ? 44 : 52)
    : randomInteger(intensity === 'high' ? 56 : 38, intensity === 'high' ? 78 : 68);

  return hslToHex(pickPaletteHue(background, index), saturation, lightness);
}

function createNearBackgroundColor(background: ColorContext) {
  const lightnessOffset = background.isLight ? -10 : 10;
  const saturation = clamp(background.hsl.saturation + randomInteger(-8, 12), 0, 100);

  return hslToHex(
    background.hsl.hue + randomInteger(-10, 10),
    saturation,
    clamp(background.hsl.lightness + lightnessOffset, 0, 100),
  );
}

function pickPaletteHue(background: ColorContext, index: number) {
  const hueOffsets = choose([
    [0, 32, 68],
    [0, 72, 144],
    [0, 120, 240],
    [0, 180, 36],
    [0, -42, 54],
  ]);

  return background.paletteHue + hueOffsets[index % hueOffsets.length] + randomInteger(-14, 14);
}

function pickWeightedStyle() {
  return pickWeighted(WEIGHTED_STYLES);
}

function applyRandomTimingPreset(
  stops: AgeGradientStop[],
  style: Exclude<AgeGradientStyleId, 'pulse'>,
) {
  return applyGradientTimingPreset(stops, pickTimingPreset(style));
}

function pickTimingPreset(style: Exclude<AgeGradientStyleId, 'pulse'>) {
  const timingsByStyle: Record<Exclude<AgeGradientStyleId, 'pulse'>, Array<WeightedOption<GradientTimingPresetId>>> = {
    flow: [
      { value: 'even', weight: 0.28 },
      { value: 'bloom', weight: 0.26 },
      { value: 'comet', weight: 0.24 },
      { value: 'pulse', weight: 0.22 },
    ],
    rise: [
      { value: 'bloom', weight: 0.42 },
      { value: 'hold-start', weight: 0.28 },
      { value: 'even', weight: 0.18 },
      { value: 'comet', weight: 0.12 },
    ],
    flare: [
      { value: 'flash', weight: 0.34 },
      { value: 'hold-end', weight: 0.28 },
      { value: 'even', weight: 0.22 },
      { value: 'comet', weight: 0.16 },
    ],
  };

  return pickWeighted(timingsByStyle[style]);
}

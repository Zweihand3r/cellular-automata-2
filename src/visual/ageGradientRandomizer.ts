import {
  MAX_AGE_GRADIENT_STOPS,
  type AgeGradientStyleId,
  type AgeGradientStop,
  type GradientDistributionPresetId,
} from '../constants/visualPresets';
import { hslToHex } from '../utilities/colorUtils';
import { lerp } from '../utilities/numberUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import { choose, pickWeighted, randomInteger, rollChance, type WeightedOption } from '../utilities/randomUtils';
import {
  createFlowGradientStops,
  createFlowGradientStopsFromColors,
} from './flowGradientGenerator';
import {
  createPulsingGradientStopsFromColors,
  createPulsingGradientStops,
  PULSING_GRADIENT_TOPOLOGIES,
} from './pulsingGradientGenerator';
import { createGradientStopsWithWeightedDistribution } from './gradientDistributionGenerator';
import {
  createRandomColorOrder,
  sortColorsByBackgroundContrast,
} from './gradientColorReuse';
import { createNearBackgroundColor } from './visualColorGenerator';

export type RandomAgeGradient = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
};

export type RandomAgeGradientOptions = {
  style?: AgeGradientStyleId;
  backgroundColor: string;
  sourceColors?: readonly string[];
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

const WEIGHTED_DISTRIBUTIONS = {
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
} satisfies Record<
  'flare' | 'rise',
  Array<WeightedOption<GradientDistributionPresetId>>
>;

export function createRandomAgeGradient({
  style = pickWeightedStyle(),
  backgroundColor,
  sourceColors,
}: RandomAgeGradientOptions): RandomAgeGradient {
  const background = createColorContext(backgroundColor);

  switch (style) {
    case 'pulse':
      return createPulseGradient(background, sourceColors);
    case 'flow':
      return createFlowGradient(background, sourceColors);
    case 'rise':
      return createRiseGradient(background, sourceColors);
    case 'flare':
      return createFlareGradient(background, sourceColors);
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

function createPulseGradient(
  background: ColorContext,
  sourceColors?: readonly string[],
): RandomAgeGradient {
  const topology = choose(PULSING_GRADIENT_TOPOLOGIES);

  return {
    ageGradientStops: sourceColors
      ? createPulsingGradientStopsFromColors({
          accentColors: createRandomColorOrder(sourceColors),
          backgroundColor: background.hex,
          topology,
        })
      : createPulsingGradientStops({
          backgroundColor: background.hex,
          createAccentColor: (index) => createAccentColor(background, index),
          topology,
        }),
    ageLength: randomInteger(48, 140),
    ageLoop: true,
  };
}

function createFlowGradient(
  background: ColorContext,
  sourceColors?: readonly string[],
): RandomAgeGradient {
  return {
    ageGradientStops: sourceColors
      ? createFlowGradientStopsFromColors(
          closeReusableColorPath(sourceColors, background.hex),
        )
      : createFlowGradientStops({
          colorCount: randomInteger(4, 7),
          createColor: (hue, index) => createFlowAccentColor(
            background,
            hue,
            index % 2 === 0 ? 'high' : 'medium',
          ),
          startHue: background.paletteHue + randomInteger(-36, 36),
        }),
    ageLength: randomInteger(120, 240),
    ageLoop: true,
  };
}

function createRiseGradient(
  background: ColorContext,
  sourceColors?: readonly string[],
): RandomAgeGradient {
  if (sourceColors) {
    const colors = [
      background.hex,
      ...sortColorsByBackgroundContrast(
        sourceColors,
        background.hex,
        'ascending',
      ).slice(0, MAX_AGE_GRADIENT_STOPS - 1),
    ];

    return {
      ageGradientStops: createGradientStopsWithWeightedDistribution(
        colors,
        WEIGHTED_DISTRIBUTIONS.rise,
      ),
      ageLength: randomInteger(160, 255),
      ageLoop: false,
    };
  }

  const stopCount = randomInteger(4, 6);
  const targetHue = pickPaletteHue(background, 0);
  const startColor = createNearBackgroundColor(background);
  const colors = Array.from({ length: stopCount }, (_, index) => {
    if (index === 0) {
      return startColor;
    }

    const progress = index / (stopCount - 1);

    return hslToHex(
      lerp(background.paletteHue, targetHue, progress),
      lerp(Math.max(background.hsl.saturation, 42), randomInteger(78, 100), progress),
      lerp(
        background.isLight ? randomInteger(44, 56) : randomInteger(18, 30),
        background.isLight ? randomInteger(18, 38) : randomInteger(72, 94),
        progress,
      ),
    );
  });

  return {
    ageGradientStops: createGradientStopsWithWeightedDistribution(
      colors,
      WEIGHTED_DISTRIBUTIONS.rise,
    ),
    ageLength: randomInteger(160, 255),
    ageLoop: false,
  };
}

function createFlareGradient(
  background: ColorContext,
  sourceColors?: readonly string[],
): RandomAgeGradient {
  if (sourceColors) {
    const colors = [
      ...sortColorsByBackgroundContrast(
        sourceColors,
        background.hex,
        'descending',
      ).slice(0, MAX_AGE_GRADIENT_STOPS - 1),
      background.hex,
    ];

    return {
      ageGradientStops: createGradientStopsWithWeightedDistribution(
        colors,
        WEIGHTED_DISTRIBUTIONS.flare,
      ),
      ageLength: randomInteger(100, 255),
      ageLoop: false,
    };
  }

  const stopCount = randomInteger(3, 5);
  const startHue = pickPaletteHue(background, 0);
  const colors = Array.from({ length: stopCount }, (_, index) => {
    if (index === stopCount - 1) {
      return background.hex;
    }

    const progress = index / (stopCount - 1);

    return hslToHex(
      lerp(startHue, background.hsl.hue, progress),
      lerp(randomInteger(72, 100), background.hsl.saturation, progress),
      lerp(background.isLight ? randomInteger(18, 38) : randomInteger(76, 94), background.hsl.lightness, progress),
    );
  });

  return {
    ageGradientStops: createGradientStopsWithWeightedDistribution(
      colors,
      WEIGHTED_DISTRIBUTIONS.flare,
    ),
    ageLength: randomInteger(100, 255),
    ageLoop: false,
  };
}

function createAccentColor(
  background: ColorContext,
  index: number,
  intensity: 'high' | 'medium' = 'high',
) {
  return createAgeAccentColor(
    background,
    pickPaletteHue(background, index),
    intensity,
  );
}

function createAgeAccentColor(
  background: ColorContext,
  hue: number,
  intensity: 'high' | 'medium',
) {
  const saturation = intensity === 'high' ? randomInteger(78, 100) : randomInteger(62, 92);
  const lightness = background.isLight
    ? randomInteger(18, intensity === 'high' ? 44 : 52)
    : randomInteger(intensity === 'high' ? 56 : 38, intensity === 'high' ? 78 : 68);

  return hslToHex(hue, saturation, lightness);
}

function createFlowAccentColor(
  background: ColorContext,
  hue: number,
  intensity: 'high' | 'medium',
) {
  return createAgeAccentColor(background, hue, intensity);
}

function closeReusableColorPath(
  sourceColors: readonly string[],
  fallbackColor: string,
) {
  const colors = createRandomColorOrder(sourceColors)
    .slice(0, MAX_AGE_GRADIENT_STOPS - 1);
  const firstColor = colors[0] ?? fallbackColor;

  return [...colors, firstColor];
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

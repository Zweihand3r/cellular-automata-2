import {
  applyGradientTimingPreset,
  type AgeGradientStop,
  type TrailGradientStyleId,
  type GradientTimingPresetId,
} from '../constants/visualPresets';
import { hslToHex } from '../utilities/colorUtils';
import { clamp } from '../utilities/numberUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import { choose, pickWeighted, randomInteger, rollChance, type WeightedOption } from '../utilities/randomUtils';
import {
  createPulsingGradientStops,
  PULSING_GRADIENT_TOPOLOGIES,
} from './pulsingGradientGenerator';

export type RandomTrailGradient = {
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

export type RandomTrailGradientOptions = {
  style?: TrailGradientStyleId;
  backgroundColor: string;
};

export type RandomTrailGradientStopColorsOptions = {
  backgroundColor: string;
  stops: AgeGradientStop[];
};

const WEIGHTED_TRAIL_STYLES: Array<WeightedOption<TrailGradientStyleId>> = [
  { value: 'fade', weight: 0.5 },
  { value: 'echo', weight: 0.25 },
  { value: 'stain', weight: 0.25 },
];

export function createRandomTrailGradient({
  style = pickWeightedTrailStyle(),
  backgroundColor,
}: RandomTrailGradientOptions): RandomTrailGradient {
  const background = createColorContext(backgroundColor);

  switch (style) {
    case 'echo':
      return createEchoTrail(background);
    case 'fade':
      return createFadeTrail(background);
    case 'stain':
      return createStainTrail(background);
  }
}

export function createRandomTrailGradientStopColors({
  backgroundColor,
  stops,
}: RandomTrailGradientStopColorsOptions) {
  const background = createColorContext(backgroundColor);

  return stops.map((stop, index) => {
    const terminalColor = stops[stops.length - 1]?.color.toLowerCase();
    const shouldReturnToBackground = terminalColor === background.hex.toLowerCase();

    if (index === stops.length - 1 && shouldReturnToBackground) {
      return { ...stop, color: background.hex };
    }

    return {
      ...stop,
      color:
        index === stops.length - 1
          ? createStainColor(background)
          : createTrailAccent(background, index),
    };
  });
}

function createEchoTrail(background: ColorContext): RandomTrailGradient {
  const topology = choose(PULSING_GRADIENT_TOPOLOGIES);
  const accentHue = background.paletteHue + choose([-42, 0, 38, 82, 156, 210]);

  return {
    trailGradientStops: createPulsingGradientStops({
      backgroundColor: background.hex,
      createAccentColor: (index) => createEchoAccentColor(background, accentHue, index),
      topology,
    }),
    trailLength: randomInteger(80, 190),
    trailLoop: true,
  };
}

function createEchoAccentColor(
  background: ColorContext,
  accentHue: number,
  index: number,
) {
  const hue = index === 0
    ? accentHue
    : accentHue + choose([34, 68, 126, 144, 180, 226]) + randomInteger(-10, 10);
  const intensity = index > 0 && index % 3 === 2 ? 'mid' : 'bright';

  return createAccentColor(background, hue, intensity);
}

function createFadeTrail(background: ColorContext): RandomTrailGradient {
  const variant = choose(['ember', 'ash', 'ghost', 'electric', 'burnout'] as const);
  const hue =
    variant === 'ember' || variant === 'burnout'
      ? choose([randomInteger(0, 32), randomInteger(330, 358), randomInteger(36, 54)])
      : variant === 'ash'
        ? randomInteger(190, 230)
        : variant === 'ghost'
          ? choose([randomInteger(170, 205), randomInteger(205, 245), randomInteger(265, 300)])
          : background.paletteHue + choose([72, 126, 180, 226]);
  const aliveColor =
    variant === 'ash'
      ? hslToHex(hue, randomInteger(8, 24), background.isLight ? randomInteger(18, 34) : randomInteger(78, 94))
      : createAccentColor(background, hue, 'bright');
  const midColor =
    variant === 'ember' || variant === 'burnout'
      ? hslToHex(hue + randomInteger(-18, 18), randomInteger(76, 100), randomInteger(38, 66))
      : variant === 'ash'
        ? hslToHex(hue, randomInteger(6, 20), background.isLight ? randomInteger(34, 48) : randomInteger(54, 72))
        : createAccentColor(background, hue + randomInteger(22, 58), 'mid');
  const lowColor =
    variant === 'burnout'
      ? hslToHex(hue + randomInteger(-8, 18), randomInteger(50, 78), background.isLight ? randomInteger(36, 52) : randomInteger(18, 34))
      : createNearBackgroundColor(background);

  return {
    trailGradientStops: applyRandomTimingPreset(
      [
        { color: aliveColor, position: 0 },
        { color: midColor, position: randomInteger(18, 38) },
        { color: lowColor, position: randomInteger(58, 82) },
        { color: background.hex, position: 100 },
      ],
      'fade',
    ),
    trailLength: randomInteger(110, 255),
    trailLoop: false,
  };
}

function createStainTrail(background: ColorContext): RandomTrailGradient {
  const stainHue = background.paletteHue + choose([-132, -72, -24, 48, 116, 180]);
  const aliveColor = createAccentColor(background, stainHue + choose([-36, 0, 42]), 'bright');
  const terminalColor = createStainColor(background, stainHue);
  const startsFromBackground = rollChance(0.5);

  return {
    trailGradientStops: applyRandomTimingPreset(
      startsFromBackground
        ? [
            { color: background.hex, position: 0 },
            { color: createAccentColor(background, stainHue, 'mid'), position: randomInteger(30, 52) },
            { color: terminalColor, position: 100 },
          ]
        : [
            { color: aliveColor, position: 0 },
            { color: createAccentColor(background, stainHue + randomInteger(-24, 24), 'mid'), position: randomInteger(24, 42) },
            { color: terminalColor, position: 100 },
          ],
      'stain',
    ),
    trailLength: randomInteger(160, 255),
    trailLoop: false,
  };
}

function createTrailAccent(background: ColorContext, index: number) {
  if (index === 0) {
    return hslToHex(
      background.paletteHue + randomInteger(-24, 24),
      randomInteger(68, 100),
      background.isLight ? randomInteger(16, 38) : randomInteger(68, 94),
    );
  }

  return hslToHex(
    background.paletteHue + choose([34, 72, 120, 180]) + randomInteger(-18, 18),
    randomInteger(42, 86),
    background.isLight ? randomInteger(30, 62) : randomInteger(28, 68),
  );
}

function createAccentColor(
  background: ColorContext,
  hue: number,
  intensity: 'bright' | 'mid',
) {
  const saturation =
    intensity === 'bright' ? randomInteger(72, 100) : randomInteger(42, 86);
  const lightness =
    intensity === 'bright'
      ? background.isLight
        ? randomInteger(18, 42)
        : randomInteger(66, 96)
      : background.isLight
        ? randomInteger(28, 58)
        : randomInteger(30, 68);

  return hslToHex(hue, saturation, lightness);
}

function createStainColor(background: ColorContext, hue = background.paletteHue) {
  return hslToHex(
    hue + choose([-28, 0, 28, 72]),
    randomInteger(46, 92),
    background.isLight ? randomInteger(18, 42) : randomInteger(34, 62),
  );
}

function createNearBackgroundColor(background: ColorContext) {
  return hslToHex(
    background.hsl.hue + randomInteger(-10, 10),
    clamp(background.hsl.saturation + randomInteger(-8, 12), 0, 100),
    clamp(background.hsl.lightness + (background.isLight ? -8 : 8), 0, 100),
  );
}

function pickWeightedTrailStyle() {
  return pickWeighted(WEIGHTED_TRAIL_STYLES);
}

function applyRandomTimingPreset(
  stops: AgeGradientStop[],
  style: Exclude<TrailGradientStyleId, 'echo'>,
) {
  return applyGradientTimingPreset(stops, pickTimingPreset(style));
}

function pickTimingPreset(style: Exclude<TrailGradientStyleId, 'echo'>) {
  const timingsByStyle: Record<Exclude<TrailGradientStyleId, 'echo'>, Array<WeightedOption<GradientTimingPresetId>>> = {
    fade: [
      { value: 'flash', weight: 0.34 },
      { value: 'hold-end', weight: 0.3 },
      { value: 'even', weight: 0.22 },
      { value: 'comet', weight: 0.14 },
    ],
    stain: [
      { value: 'bloom', weight: 0.36 },
      { value: 'hold-start', weight: 0.3 },
      { value: 'even', weight: 0.2 },
      { value: 'comet', weight: 0.14 },
    ],
  };

  return pickWeighted(timingsByStyle[style]);
}

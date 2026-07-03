import {
  applyGradientTimingPreset,
  type AgeGradientStop,
  type DecayGradientArchetypeId,
  type GradientTimingPresetId,
} from '../constants/visualPresets';
import { hslToHex } from '../utilities/colorUtils';
import { clamp } from '../utilities/numberUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import { choose, pickWeighted, randomInteger, rollChance, type WeightedOption } from '../utilities/randomUtils';

export type RandomDecayGradient = {
  decayAliveColor: string;
  decayGradientStops: AgeGradientStop[];
  decayLength: number;
  decayLoop: boolean;
};

export type RandomDecayGradientOptions = {
  archetype?: DecayGradientArchetypeId;
  backgroundColor: string;
};

export type RandomDecayGradientStopColorsOptions = {
  backgroundColor: string;
  stops: AgeGradientStop[];
};

const WEIGHTED_DECAY_ARCHETYPES: Array<WeightedOption<DecayGradientArchetypeId>> = [
  { value: 'fade', weight: 0.5 },
  { value: 'echo', weight: 0.25 },
  { value: 'stain', weight: 0.25 },
];

const ECHO_TEMPLATES: Array<'banded' | 'sweep' | 'hybrid'> = [
  'banded',
  'sweep',
  'hybrid',
];

export function createRandomDecayGradient({
  archetype = pickWeightedDecayArchetype(),
  backgroundColor,
}: RandomDecayGradientOptions): RandomDecayGradient {
  const background = createColorContext(backgroundColor);

  switch (archetype) {
    case 'echo':
      return createEchoDecay(background);
    case 'fade':
      return createFadeDecay(background);
    case 'stain':
      return createStainDecay(background);
  }
}

export function createRandomDecayGradientStopColors({
  backgroundColor,
  stops,
}: RandomDecayGradientStopColorsOptions) {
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
          : createDecayAccent(background, index),
    };
  });
}

function createEchoDecay(background: ColorContext): RandomDecayGradient {
  const template = choose(ECHO_TEMPLATES);

  return {
    decayAliveColor: background.hex,
    decayGradientStops: applyRandomTimingPreset(
      createEchoTemplateStops(template, background),
      'echo',
    ),
    decayLength: randomInteger(80, 190),
    decayLoop: rollChance(0.12),
  };
}

function createEchoTemplateStops(
  template: 'banded' | 'sweep' | 'hybrid',
  background: ColorContext,
): AgeGradientStop[] {
  const accentHue = background.paletteHue + choose([-42, 0, 38, 82, 156, 210]);
  const accentOne = createAccentColor(background, accentHue, 'bright');
  const accentTwo = createAccentColor(background, accentHue + choose([34, 68, 126]), 'bright');
  const accentThree = createAccentColor(background, accentHue + choose([72, 144, 180, 226]), 'mid');

  if (template === 'banded') {
    return [
      { color: background.hex, position: 0 },
      { color: accentOne, position: randomInteger(12, 20) },
      { color: background.hex, position: randomInteger(28, 36) },
      { color: accentTwo, position: randomInteger(48, 60) },
      { color: background.hex, position: randomInteger(68, 78) },
      { color: accentThree, position: randomInteger(82, 92) },
      { color: background.hex, position: 100 },
    ];
  }

  if (template === 'sweep') {
    return [
      { color: background.hex, position: 0 },
      { color: accentOne, position: randomInteger(18, 28) },
      { color: accentTwo, position: randomInteger(42, 54) },
      { color: accentThree, position: randomInteger(68, 82) },
      { color: background.hex, position: 100 },
    ];
  }

  return [
    { color: background.hex, position: 0 },
    { color: accentOne, position: randomInteger(14, 24) },
    { color: accentTwo, position: randomInteger(34, 48) },
    { color: background.hex, position: randomInteger(56, 66) },
    { color: accentThree, position: randomInteger(76, 88) },
    { color: background.hex, position: 100 },
  ];
}

function createFadeDecay(background: ColorContext): RandomDecayGradient {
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
    decayAliveColor: aliveColor,
    decayGradientStops: applyRandomTimingPreset(
      [
        { color: aliveColor, position: 0 },
        { color: midColor, position: randomInteger(18, 38) },
        { color: lowColor, position: randomInteger(58, 82) },
        { color: background.hex, position: 100 },
      ],
      'fade',
    ),
    decayLength: randomInteger(110, 255),
    decayLoop: false,
  };
}

function createStainDecay(background: ColorContext): RandomDecayGradient {
  const stainHue = background.paletteHue + choose([-132, -72, -24, 48, 116, 180]);
  const aliveColor = createAccentColor(background, stainHue + choose([-36, 0, 42]), 'bright');
  const terminalColor = createStainColor(background, stainHue);
  const startsFromBackground = rollChance(0.5);

  return {
    decayAliveColor: startsFromBackground ? background.hex : aliveColor,
    decayGradientStops: applyRandomTimingPreset(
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
    decayLength: randomInteger(160, 255),
    decayLoop: false,
  };
}

function createDecayAccent(background: ColorContext, index: number) {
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

function pickWeightedDecayArchetype() {
  return pickWeighted(WEIGHTED_DECAY_ARCHETYPES);
}

function applyRandomTimingPreset(
  stops: AgeGradientStop[],
  archetype: DecayGradientArchetypeId,
) {
  return applyGradientTimingPreset(stops, pickTimingPreset(archetype));
}

function pickTimingPreset(archetype: DecayGradientArchetypeId) {
  const timingsByArchetype: Record<DecayGradientArchetypeId, Array<WeightedOption<GradientTimingPresetId>>> = {
    echo: [
      { value: 'pulse', weight: 0.32 },
      { value: 'snap', weight: 0.26 },
      { value: 'comet', weight: 0.22 },
      { value: 'even', weight: 0.2 },
    ],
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

  return pickWeighted(timingsByArchetype[archetype]);
}

import {
  applyGradientTimingPreset,
  type AgeGradientStop,
  type DecayGradientArchetypeId,
  type GradientTimingPresetId,
} from '../constants/visualPresets';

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

type HslColor = {
  hue: number;
  saturation: number;
  lightness: number;
};

type ColorContext = {
  hex: string;
  hsl: HslColor;
  isLight: boolean;
  paletteHue: number;
};

type WeightedTimingPreset = {
  id: GradientTimingPresetId;
  weight: number;
};

const WEIGHTED_DECAY_ARCHETYPES: Array<{ id: DecayGradientArchetypeId; weight: number }> = [
  { id: 'fade', weight: 0.5 },
  { id: 'echo', weight: 0.25 },
  { id: 'stain', weight: 0.25 },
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
    decayLoop: Math.random() < 0.12,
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
  const startsFromBackground = Math.random() < 0.5;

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
  const roll = Math.random();
  let cursor = 0;

  for (const archetype of WEIGHTED_DECAY_ARCHETYPES) {
    cursor += archetype.weight;

    if (roll <= cursor) {
      return archetype.id;
    }
  }

  return WEIGHTED_DECAY_ARCHETYPES[WEIGHTED_DECAY_ARCHETYPES.length - 1].id;
}

function applyRandomTimingPreset(
  stops: AgeGradientStop[],
  archetype: DecayGradientArchetypeId,
) {
  return applyGradientTimingPreset(stops, pickTimingPreset(archetype));
}

function pickTimingPreset(archetype: DecayGradientArchetypeId) {
  const timingsByArchetype: Record<DecayGradientArchetypeId, WeightedTimingPreset[]> = {
    echo: [
      { id: 'pulse', weight: 0.32 },
      { id: 'snap', weight: 0.26 },
      { id: 'comet', weight: 0.22 },
      { id: 'even', weight: 0.2 },
    ],
    fade: [
      { id: 'flash', weight: 0.34 },
      { id: 'hold-end', weight: 0.3 },
      { id: 'even', weight: 0.22 },
      { id: 'comet', weight: 0.14 },
    ],
    stain: [
      { id: 'bloom', weight: 0.36 },
      { id: 'hold-start', weight: 0.3 },
      { id: 'even', weight: 0.2 },
      { id: 'comet', weight: 0.14 },
    ],
  };

  return pickWeightedTimingPreset(timingsByArchetype[archetype]);
}

function pickWeightedTimingPreset(presets: WeightedTimingPreset[]) {
  const roll = Math.random();
  let cursor = 0;

  for (const preset of presets) {
    cursor += preset.weight;

    if (roll <= cursor) {
      return preset.id;
    }
  }

  return presets[presets.length - 1].id;
}

function createColorContext(hexColor: string): ColorContext {
  const rgb = parseHexColor(hexColor);
  const hsl = rgbToHsl(rgb);

  return {
    hex: rgbToHex(rgb),
    hsl,
    isLight: getRelativeLuminance(rgb) > 0.52,
    paletteHue: pickBasePaletteHue(hsl),
  };
}

function pickBasePaletteHue(background: HslColor) {
  if (background.saturation < 12) {
    return choose([
      randomInteger(0, 35),
      randomInteger(36, 70),
      randomInteger(285, 335),
      randomInteger(170, 225),
      randomInteger(225, 275),
    ]);
  }

  return background.hue + choose([-150, -105, -60, 45, 90, 135, 180]);
}

function parseHexColor(hexColor: string) {
  const fallback = { red: 0, green: 0, blue: 0 };
  const normalized = hexColor.trim().replace('#', '');
  const fullHex =
    normalized.length === 3
      ? normalized
          .split('')
          .map((digit) => `${digit}${digit}`)
          .join('')
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(fullHex)) {
    return fallback;
  }

  const value = Number.parseInt(fullHex, 16);

  return {
    red: (value >> 16) & 255,
    green: (value >> 8) & 255,
    blue: value & 255,
  };
}

function rgbToHsl({ red, green, blue }: { red: number; green: number; blue: number }): HslColor {
  const normalizedRed = red / 255;
  const normalizedGreen = green / 255;
  const normalizedBlue = blue / 255;
  const max = Math.max(normalizedRed, normalizedGreen, normalizedBlue);
  const min = Math.min(normalizedRed, normalizedGreen, normalizedBlue);
  const lightness = (max + min) / 2;
  const delta = max - min;

  if (delta === 0) {
    return { hue: 0, saturation: 0, lightness: lightness * 100 };
  }

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue: number;

  if (max === normalizedRed) {
    hue = 60 * (((normalizedGreen - normalizedBlue) / delta) % 6);
  } else if (max === normalizedGreen) {
    hue = 60 * ((normalizedBlue - normalizedRed) / delta + 2);
  } else {
    hue = 60 * ((normalizedRed - normalizedGreen) / delta + 4);
  }

  return {
    hue: ((hue % 360) + 360) % 360,
    saturation: saturation * 100,
    lightness: lightness * 100,
  };
}

function getRelativeLuminance({ red, green, blue }: { red: number; green: number; blue: number }) {
  const [linearRed, linearGreen, linearBlue] = [red, green, blue].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * linearRed + 0.7152 * linearGreen + 0.0722 * linearBlue;
}

function rgbToHex({ red, green, blue }: { red: number; green: number; blue: number }) {
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function hslToHex(hue: number, saturation: number, lightness: number) {
  const normalizedHue = ((hue % 360) + 360) % 360;
  const safeSaturation = clamp(saturation, 0, 100) / 100;
  const safeLightness = clamp(lightness, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * safeLightness - 1)) * safeSaturation;
  const huePrime = normalizedHue / 60;
  const secondary = chroma * (1 - Math.abs((huePrime % 2) - 1));
  const match = safeLightness - chroma / 2;
  const [red, green, blue] = getRgbPrime(huePrime, chroma, secondary).map((channel) =>
    Math.round((channel + match) * 255),
  );

  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function getRgbPrime(huePrime: number, chroma: number, secondary: number) {
  if (huePrime < 1) {
    return [chroma, secondary, 0];
  }

  if (huePrime < 2) {
    return [secondary, chroma, 0];
  }

  if (huePrime < 3) {
    return [0, chroma, secondary];
  }

  if (huePrime < 4) {
    return [0, secondary, chroma];
  }

  if (huePrime < 5) {
    return [secondary, 0, chroma];
  }

  return [chroma, 0, secondary];
}

function toHex(value: number) {
  return clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0');
}

function randomInteger(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choose<T>(options: T[]) {
  return options[randomInteger(0, options.length - 1)];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

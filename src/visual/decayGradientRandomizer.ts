import {
  type AgeGradientStop,
  type DecayGradientArchetypeId,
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

const WEIGHTED_DECAY_ARCHETYPES: Array<{ id: DecayGradientArchetypeId; weight: number }> = [
  { id: 'ember', weight: 0.3 },
  { id: 'ash', weight: 0.24 },
  { id: 'ghost', weight: 0.24 },
  { id: 'stain', weight: 0.22 },
];

export function createRandomDecayGradient({
  archetype = pickWeightedDecayArchetype(),
  backgroundColor,
}: RandomDecayGradientOptions): RandomDecayGradient {
  const background = createColorContext(backgroundColor);

  switch (archetype) {
    case 'ember':
      return createEmberDecay(background);
    case 'ash':
      return createAshDecay(background);
    case 'ghost':
      return createGhostDecay(background);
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
    if (index === stops.length - 1) {
      return { ...stop, color: background.hex };
    }

    return {
      ...stop,
      color: createDecayAccent(background, index),
    };
  });
}

function createEmberDecay(background: ColorContext): RandomDecayGradient {
  const aliveColor = hslToHex(randomInteger(40, 54), randomInteger(72, 100), background.isLight ? randomInteger(18, 34) : randomInteger(78, 96));

  return {
    decayAliveColor: aliveColor,
    decayGradientStops: [
      { color: aliveColor, position: 0 },
      { color: hslToHex(randomInteger(20, 34), randomInteger(86, 100), randomInteger(48, 66)), position: randomInteger(18, 28) },
      { color: hslToHex(randomInteger(0, 12), randomInteger(72, 96), randomInteger(28, 44)), position: randomInteger(44, 58) },
      { color: createNearBackgroundColor(background), position: randomInteger(76, 88) },
      { color: background.hex, position: 100 },
    ],
    decayLength: randomInteger(120, 255),
    decayLoop: false,
  };
}

function createAshDecay(background: ColorContext): RandomDecayGradient {
  const coolHue = randomInteger(190, 230);
  const aliveColor = hslToHex(coolHue, randomInteger(8, 22), background.isLight ? randomInteger(18, 32) : randomInteger(82, 94));

  return {
    decayAliveColor: aliveColor,
    decayGradientStops: [
      { color: aliveColor, position: 0 },
      { color: hslToHex(coolHue, randomInteger(6, 18), background.isLight ? randomInteger(32, 44) : randomInteger(58, 72)), position: randomInteger(28, 42) },
      { color: createNearBackgroundColor(background), position: randomInteger(66, 82) },
      { color: background.hex, position: 100 },
    ],
    decayLength: randomInteger(170, 255),
    decayLoop: false,
  };
}

function createGhostDecay(background: ColorContext): RandomDecayGradient {
  const hue = choose([randomInteger(170, 205), randomInteger(205, 245), randomInteger(265, 300)]);
  const aliveColor = hslToHex(hue, randomInteger(44, 74), background.isLight ? randomInteger(22, 42) : randomInteger(76, 94));

  return {
    decayAliveColor: aliveColor,
    decayGradientStops: [
      { color: aliveColor, position: 0 },
      { color: hslToHex(hue + randomInteger(-18, 22), randomInteger(68, 96), background.isLight ? randomInteger(28, 48) : randomInteger(54, 74)), position: randomInteger(18, 32) },
      { color: hslToHex(hue + randomInteger(28, 62), randomInteger(42, 76), background.isLight ? randomInteger(42, 60) : randomInteger(30, 48)), position: randomInteger(54, 72) },
      { color: background.hex, position: 100 },
    ],
    decayLength: randomInteger(90, 190),
    decayLoop: false,
  };
}

function createStainDecay(background: ColorContext): RandomDecayGradient {
  const stainHue = background.paletteHue + choose([-36, 0, 42, 95, 180]);
  const aliveColor = hslToHex(stainHue, randomInteger(72, 100), background.isLight ? randomInteger(18, 34) : randomInteger(66, 84));

  return {
    decayAliveColor: aliveColor,
    decayGradientStops: [
      { color: aliveColor, position: 0 },
      { color: hslToHex(stainHue + randomInteger(-24, 24), randomInteger(62, 94), background.isLight ? randomInteger(28, 44) : randomInteger(46, 62)), position: randomInteger(22, 36) },
      { color: hslToHex(stainHue + randomInteger(38, 86), randomInteger(44, 78), background.isLight ? randomInteger(46, 62) : randomInteger(24, 40)), position: randomInteger(58, 78) },
      { color: background.hex, position: 100 },
    ],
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

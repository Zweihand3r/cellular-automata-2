import {
  type AgeGradientStop,
  type NeighborGradientArchetypeId,
} from '../constants/visualPresets';

export type RandomNeighborGradient = {
  neighborGradientStops: AgeGradientStop[];
};

export type RandomNeighborGradientOptions = {
  archetype?: NeighborGradientArchetypeId;
  backgroundColor: string;
};

export type RandomNeighborGradientStopColorsOptions = {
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

const WEIGHTED_NEIGHBOR_ARCHETYPES: Array<{
  id: NeighborGradientArchetypeId;
  weight: number;
}> = [
  { id: 'density', weight: 0.25 },
  { id: 'inverse-density', weight: 0.18 },
  { id: 'survival', weight: 0.22 },
  { id: 'threshold', weight: 0.16 },
  { id: 'static-counts', weight: 0.09 },
  { id: 'rise', weight: 0.08 },
  { id: 'rim', weight: 0.12 },
];

const COUNT_POSITIONS = [0, 13, 25, 38, 50, 63, 75, 88, 100];

export function createRandomNeighborGradient({
  archetype = pickWeightedNeighborArchetype(),
  backgroundColor,
}: RandomNeighborGradientOptions): RandomNeighborGradient {
  const background = createColorContext(backgroundColor);

  switch (archetype) {
    case 'density':
      return { neighborGradientStops: createDensityStops(background) };
    case 'inverse-density':
      return { neighborGradientStops: createInverseDensityStops(background) };
    case 'survival':
      return { neighborGradientStops: createSurvivalStops(background) };
    case 'threshold':
      return { neighborGradientStops: createThresholdStops(background) };
    case 'static-counts':
      return { neighborGradientStops: createStaticCountStops(background) };
    case 'rise':
      return { neighborGradientStops: createRiseStops(background) };
    case 'rim':
      return { neighborGradientStops: createRimStops(background) };
  }
}

export function createRandomNeighborGradientStopColors({
  backgroundColor,
  stops,
}: RandomNeighborGradientStopColorsOptions) {
  const archetype = stops.length >= 9 ? 'static-counts' : pickWeightedNeighborArchetype();
  const nextStops = createRandomNeighborGradient({
    archetype,
    backgroundColor,
  }).neighborGradientStops;

  return stops.map((stop, index) => ({
    ...stop,
    color: nextStops[index % nextStops.length]?.color ?? stop.color,
  }));
}

function createDensityStops(background: ColorContext): AgeGradientStop[] {
  const hue = background.paletteHue + choose([0, 24, 52, 180]);

  return [
    { color: createNearBackgroundColor(background), position: 0 },
    { color: hslToHex(hue + 190, 70, background.isLight ? 36 : 42), position: 25 },
    { color: hslToHex(hue + 120, 82, background.isLight ? 32 : 56), position: 50 },
    { color: hslToHex(hue + 36, 92, background.isLight ? 36 : 68), position: 75 },
    { color: hslToHex(hue, 100, background.isLight ? 24 : 86), position: 100 },
  ];
}

function createInverseDensityStops(background: ColorContext): AgeGradientStop[] {
  const hue = background.paletteHue + choose([-36, 0, 40, 180]);

  return [
    { color: hslToHex(hue, 100, background.isLight ? 24 : 88), position: 0 },
    { color: hslToHex(hue + 42, 88, background.isLight ? 32 : 70), position: 25 },
    { color: hslToHex(hue + 118, 72, background.isLight ? 38 : 54), position: 50 },
    { color: hslToHex(hue + 190, 54, background.isLight ? 48 : 34), position: 75 },
    { color: createNearBackgroundColor(background), position: 100 },
  ];
}

function createSurvivalStops(background: ColorContext): AgeGradientStop[] {
  const stableHue = background.paletteHue + choose([84, 120, 168]);
  const dangerHue = background.paletteHue + choose([-24, 18, 42]);

  return [
    { color: createNearBackgroundColor(background), position: 0 },
    { color: hslToHex(dangerHue, 82, background.isLight ? 42 : 36), position: 13 },
    { color: hslToHex(stableHue, 94, background.isLight ? 30 : 72), position: 25 },
    { color: hslToHex(stableHue + 38, 100, background.isLight ? 24 : 86), position: 38 },
    { color: hslToHex(dangerHue + 20, 90, background.isLight ? 34 : 64), position: 50 },
    { color: hslToHex(dangerHue - 22, 76, background.isLight ? 28 : 48), position: 75 },
    { color: createNearBackgroundColor(background), position: 100 },
  ];
}

function createThresholdStops(background: ColorContext): AgeGradientStop[] {
  const lowHue = background.paletteHue + choose([190, 220, 260]);
  const midHue = background.paletteHue + choose([90, 130, 170]);
  const highHue = background.paletteHue + choose([-20, 20, 42]);

  return [
    { color: hslToHex(lowHue, 76, background.isLight ? 34 : 44), position: 0 },
    { color: hslToHex(lowHue, 76, background.isLight ? 34 : 44), position: 13 },
    { color: hslToHex(midHue, 86, background.isLight ? 30 : 72), position: 25 },
    { color: hslToHex(midHue, 86, background.isLight ? 30 : 72), position: 38 },
    { color: hslToHex(highHue, 92, background.isLight ? 34 : 66), position: 50 },
    { color: hslToHex(highHue, 92, background.isLight ? 34 : 66), position: 63 },
    { color: hslToHex(highHue - 24, 80, background.isLight ? 24 : 48), position: 100 },
  ];
}

function createStaticCountStops(background: ColorContext): AgeGradientStop[] {
  const baseHue = background.paletteHue + randomInteger(-18, 18);

  return COUNT_POSITIONS.map((position, index) => ({
    color: hslToHex(
      baseHue + index * 43,
      randomInteger(68, 100),
      background.isLight ? randomInteger(22, 48) : randomInteger(58, 88),
    ),
    position,
  }));
}

function createRiseStops(background: ColorContext): AgeGradientStop[] {
  const hue = background.paletteHue + choose([-36, 0, 40, 96, 180]);

  return [
    { color: createNearBackgroundColor(background), position: 0 },
    { color: hslToHex(hue + 190, 62, background.isLight ? 42 : 38), position: 25 },
    { color: hslToHex(hue + 112, 80, background.isLight ? 34 : 56), position: 50 },
    { color: hslToHex(hue + 44, 92, background.isLight ? 30 : 72), position: 75 },
    { color: hslToHex(hue, 100, background.isLight ? 22 : 90), position: 100 },
  ];
}

function createRimStops(background: ColorContext): AgeGradientStop[] {
  const rimHue = background.paletteHue + choose([-32, 0, 38, 96, 180]);
  const hotHue = rimHue + choose([24, 48, 72, 136]);
  const interiorHue = rimHue + choose([-48, 54, 120, 190]);
  const edgeLightness = background.isLight ? randomInteger(18, 38) : randomInteger(74, 96);
  const interiorLightness = background.isLight ? randomInteger(38, 58) : randomInteger(18, 34);

  return [
    { color: createNearBackgroundColor(background), position: 0 },
    { color: hslToHex(rimHue, randomInteger(78, 100), edgeLightness), position: 13 },
    { color: hslToHex(hotHue, randomInteger(82, 100), background.isLight ? randomInteger(14, 32) : randomInteger(82, 98)), position: 25 },
    { color: hslToHex(rimHue + randomInteger(-18, 18), randomInteger(64, 88), edgeLightness), position: 38 },
    { color: hslToHex(interiorHue, randomInteger(28, 58), interiorLightness), position: 50 },
    { color: createNearBackgroundColor(background), position: 75 },
    { color: background.hex, position: 100 },
  ];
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

function createNearBackgroundColor(background: ColorContext) {
  return hslToHex(
    background.hsl.hue + randomInteger(-10, 10),
    clamp(background.hsl.saturation + randomInteger(-8, 12), 0, 100),
    clamp(background.hsl.lightness + (background.isLight ? -10 : 10), 0, 100),
  );
}

function pickBasePaletteHue(background: HslColor) {
  if (background.saturation < 12) {
    return choose([
      randomInteger(0, 35),
      randomInteger(36, 70),
      randomInteger(170, 225),
      randomInteger(225, 275),
      randomInteger(285, 335),
    ]);
  }

  return background.hue + choose([-150, -105, -60, 45, 90, 135, 180]);
}

function pickWeightedNeighborArchetype() {
  const roll = Math.random();
  let cursor = 0;

  for (const archetype of WEIGHTED_NEIGHBOR_ARCHETYPES) {
    cursor += archetype.weight;

    if (roll <= cursor) {
      return archetype.id;
    }
  }

  return WEIGHTED_NEIGHBOR_ARCHETYPES[WEIGHTED_NEIGHBOR_ARCHETYPES.length - 1].id;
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

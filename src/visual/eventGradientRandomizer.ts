import {
  EVENT_GRADIENT_POSITIONS,
  type AgeGradientStop,
} from '../constants/visualPresets';

export type RandomEventGradientStopColorsOptions = {
  backgroundColor: string;
};

type HslColor = {
  hue: number;
  saturation: number;
  lightness: number;
};

export function createRandomEventGradientStopColors({
  backgroundColor,
}: RandomEventGradientStopColorsOptions): AgeGradientStop[] {
  const background = createColorContext(backgroundColor);
  const baseHue = background.hue + choose([-140, -72, -28, 42, 96, 168]);
  const birthHue = baseHue + randomInteger(-16, 16);
  const aliveHue = birthHue + choose([24, 42, 72, 120]);
  const deathHue = birthHue + choose([150, 180, 210]);

  return [
    {
      color: hslToHex(birthHue, randomInteger(78, 100), background.isLight ? 24 : 88),
      position: EVENT_GRADIENT_POSITIONS[0],
    },
    {
      color: hslToHex(aliveHue, randomInteger(62, 92), background.isLight ? 34 : 64),
      position: EVENT_GRADIENT_POSITIONS[1],
    },
    {
      color: hslToHex(deathHue, randomInteger(82, 100), background.isLight ? 30 : 72),
      position: EVENT_GRADIENT_POSITIONS[2],
    },
    {
      color: createNearBackgroundColor(background),
      position: EVENT_GRADIENT_POSITIONS[3],
    },
  ];
}

function createColorContext(hexColor: string) {
  const rgb = parseHexColor(hexColor);
  const hsl = rgbToHsl(rgb);

  return {
    ...hsl,
    isLight: getRelativeLuminance(rgb) > 0.52,
  };
}

function createNearBackgroundColor(background: HslColor & { isLight: boolean }) {
  return hslToHex(
    background.hue + randomInteger(-10, 10),
    clamp(background.saturation + randomInteger(-10, 10), 0, 100),
    clamp(background.lightness + (background.isLight ? -8 : 8), 0, 100),
  );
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

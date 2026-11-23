import { clamp } from './numberUtils';

export type RgbColor = {
  red: number;
  green: number;
  blue: number;
};

export type HslColor = {
  hue: number;
  saturation: number;
  lightness: number;
};

export type HsvColor = {
  hue: number;
  saturation: number;
  value: number;
};

export const BLACK_RGB: RgbColor = { red: 0, green: 0, blue: 0 };
export const WHITE_RGB: RgbColor = { red: 255, green: 255, blue: 255 };

export function parseHexColor(hexColor: string, fallback: RgbColor = WHITE_RGB) {
  const normalized = normalizeHexColor(hexColor);

  if (!normalized) {
    return fallback;
  }

  const value = Number.parseInt(normalized.slice(1), 16);

  return {
    red: (value >> 16) & 255,
    green: (value >> 8) & 255,
    blue: value & 255,
  };
}

export function normalizeHexColor(hexColor: string) {
  const normalized = hexColor.trim().replace(/^#/, '');
  const fullHex =
    normalized.length === 3
      ? normalized
          .split('')
          .map((digit) => `${digit}${digit}`)
          .join('')
      : normalized;

  return /^[0-9a-fA-F]{6}$/.test(fullHex) ? `#${fullHex.toLowerCase()}` : null;
}

export function rgbToHsl({ red, green, blue }: RgbColor): HslColor {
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

export function rgbToHsv({ red, green, blue }: RgbColor): HsvColor {
  const normalizedRed = red / 255;
  const normalizedGreen = green / 255;
  const normalizedBlue = blue / 255;
  const max = Math.max(normalizedRed, normalizedGreen, normalizedBlue);
  const min = Math.min(normalizedRed, normalizedGreen, normalizedBlue);
  const delta = max - min;
  let hue = 0;

  if (delta > 0) {
    if (max === normalizedRed) {
      hue = 60 * (((normalizedGreen - normalizedBlue) / delta) % 6);
    } else if (max === normalizedGreen) {
      hue = 60 * ((normalizedBlue - normalizedRed) / delta + 2);
    } else {
      hue = 60 * ((normalizedRed - normalizedGreen) / delta + 4);
    }
  }

  return {
    hue: ((hue % 360) + 360) % 360,
    saturation: max === 0 ? 0 : (delta / max) * 100,
    value: max * 100,
  };
}

export function rgbToHex(color: RgbColor) {
  return `#${toHex(color.red)}${toHex(color.green)}${toHex(color.blue)}`;
}

export function hslToHex(hue: number, saturation: number, lightness: number) {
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

  return rgbToHex({ red, green, blue });
}

export function hsvToRgb({ hue, saturation, value }: HsvColor): RgbColor {
  const normalizedHue = ((hue % 360) + 360) % 360;
  const safeSaturation = clamp(saturation, 0, 100) / 100;
  const safeValue = clamp(value, 0, 100) / 100;
  const chroma = safeValue * safeSaturation;
  const huePrime = normalizedHue / 60;
  const secondary = chroma * (1 - Math.abs((huePrime % 2) - 1));
  const match = safeValue - chroma;
  const [red, green, blue] = getRgbPrime(huePrime, chroma, secondary).map((channel) =>
    Math.round((channel + match) * 255),
  );

  return { red, green, blue };
}

export function hsvToHex(color: HsvColor) {
  return rgbToHex(hsvToRgb(color));
}

export function getContrastRatio(left: RgbColor, right: RgbColor) {
  const leftLuminance = getRelativeLuminance(left);
  const rightLuminance = getRelativeLuminance(right);
  const lighter = Math.max(leftLuminance, rightLuminance);
  const darker = Math.min(leftLuminance, rightLuminance);

  return (lighter + 0.05) / (darker + 0.05);
}

export function getRelativeLuminance({ red, green, blue }: RgbColor) {
  const [linearRed, linearGreen, linearBlue] = [red, green, blue].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * linearRed + 0.7152 * linearGreen + 0.0722 * linearBlue;
}

// Black to white under the weighting below.
const MAX_WEIGHTED_RGB_DISTANCE = Math.sqrt(9 * 255 * 255);

// Weighted ("redmean") RGB distance, a cheap perceptual approximation that,
// unlike a luminance contrast, also separates hues of equal brightness.
// Scaled to [0, 1].
export function getColorDistance(left: RgbColor, right: RgbColor) {
  const meanRed = (left.red + right.red) / 2;
  const red = left.red - right.red;
  const green = left.green - right.green;
  const blue = left.blue - right.blue;
  const distance = Math.sqrt(
    (2 + meanRed / 256) * red * red
    + 4 * green * green
    + (2 + (255 - meanRed) / 256) * blue * blue,
  );

  return Math.min(1, distance / MAX_WEIGHTED_RGB_DISTANCE);
}

export function getPerceivedBrightness({ red, green, blue }: RgbColor) {
  return (red * 299 + green * 587 + blue * 114) / 1000;
}

export function mixHexColors(from: string, to: string, amount: number) {
  const fromRgb = parseHexColor(from);
  const toRgb = parseHexColor(to);

  return rgbToHex({
    red: Math.round(fromRgb.red + (toRgb.red - fromRgb.red) * amount),
    green: Math.round(fromRgb.green + (toRgb.green - fromRgb.green) * amount),
    blue: Math.round(fromRgb.blue + (toRgb.blue - fromRgb.blue) * amount),
  });
}

export function toRgba({ red, green, blue }: RgbColor, alpha: number) {
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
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

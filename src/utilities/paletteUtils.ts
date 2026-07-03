import {
  BLACK_RGB,
  getRelativeLuminance,
  parseHexColor,
  rgbToHex,
  rgbToHsl,
  type HslColor,
} from './colorUtils';
import { choose, randomInteger } from './randomUtils';

export type ColorContext = {
  hex: string;
  hsl: HslColor;
  isLight: boolean;
  paletteHue: number;
};

export function createColorContext(hexColor: string): ColorContext {
  const rgb = parseHexColor(hexColor, BLACK_RGB);
  const hsl = rgbToHsl(rgb);

  return {
    hex: rgbToHex(rgb),
    hsl,
    isLight: getRelativeLuminance(rgb) > 0.52,
    paletteHue: pickBasePaletteHue(hsl),
  };
}

export function pickBasePaletteHue(background: HslColor) {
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

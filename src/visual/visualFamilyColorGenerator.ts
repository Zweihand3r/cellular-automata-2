import {
  getContrastRatio,
  hslToHex,
  parseHexColor,
} from '../utilities/colorUtils';
import { clamp } from '../utilities/numberUtils';
import type { ColorContext } from '../utilities/paletteUtils';
import { randomInteger, rollChance } from '../utilities/randomUtils';

// Colors for recipe palettes and layer styles, measured against the
// background (see the roles in visualRecipePalette.ts).
export type VisualFamilyLayer = 'age' | 'trails';

type PlasmaEnergy = 'anchor' | 'peak';
type VisualAccentIntensity = 'bright' | 'mid';
type LightnessRange = readonly [number, number];

// A palette roll's background with its mood. Accents are vivid by default:
// HSL loses color toward white, so bright lightness stays where hues still
// read. Now and then a palette on a dark background lifts its accents into
// pastels together, so pastels arrive as a set rather than one washed-out
// swatch beside vivid ones.
export type PaletteColorContext = ColorContext & { pastel?: boolean };

const PASTEL_PALETTE_CHANCE = 0.15;
// Bright accents lift (or, on light backgrounds, darken) until they reach
// this contrast with the background, so blues on dark and yellows on light
// stay readable.
const BRIGHT_CONTRAST = { dark: 4, light: 3 } as const;

export function rollPaletteMood(background: ColorContext): PaletteColorContext {
  return {
    ...background,
    pastel: !background.isLight && rollChance(PASTEL_PALETTE_CHANCE),
  };
}

function isPastel(background: PaletteColorContext) {
  return Boolean(background.pastel) && !background.isLight;
}

export function createVisualFamilyAccentColor(
  background: PaletteColorContext,
  hue: number,
  intensity: VisualAccentIntensity,
) {
  if (isPastel(background)) {
    return intensity === 'bright'
      ? hslToHex(hue, randomInteger(70, 100), randomInteger(80, 88))
      : hslToHex(hue, randomInteger(50, 80), randomInteger(70, 80));
  }

  if (intensity === 'mid') {
    return hslToHex(
      hue,
      randomInteger(42, 84),
      background.isLight ? randomInteger(28, 58) : randomInteger(30, 68),
    );
  }

  return liftToContrast(
    background,
    hue,
    randomInteger(76, 100),
    background.isLight ? randomInteger(26, 46) : randomInteger(54, 74),
    background.isLight ? BRIGHT_CONTRAST.light : BRIGHT_CONTRAST.dark,
    background.isLight ? [16, 100] : [0, 82],
  );
}

// The most saturated role, a step brighter than bright on dark backgrounds.
export function createGlowColor(
  background: PaletteColorContext,
  hue: number,
) {
  return hslToHex(
    hue,
    randomInteger(92, 100),
    isPastel(background)
      ? randomInteger(78, 84)
      : background.isLight
        ? randomInteger(46, 52)
        : randomInteger(62, 70),
  );
}

export function createSubtleVisualFamilyColor(
  background: ColorContext,
  hue: number,
) {
  return hslToHex(
    hue,
    randomInteger(18, 42),
    background.isLight ? randomInteger(42, 58) : randomInteger(38, 58),
  );
}

export function createDivergenceSharedColor(
  background: ColorContext,
  hue: number,
) {
  return hslToHex(
    hue,
    randomInteger(38, 62),
    background.isLight
      ? randomInteger(24, 38)
      : randomInteger(62, 78),
  );
}

// Fully saturated, lightened (or darkened) until it stands out from the
// background: peaks more than anchors.
export function createPlasmaColor(
  background: PaletteColorContext,
  hue: number,
  energy: PlasmaEnergy,
) {
  const lightnessRange = background.isLight
    ? energy === 'peak' ? [52, 64] : [38, 48]
    : isPastel(background)
      ? energy === 'peak' ? [84, 90] : [72, 80]
      : energy === 'peak' ? [64, 76] : [54, 66];
  const targetContrast = background.isLight
    ? energy === 'peak' ? 1.8 : 2.4
    : energy === 'peak' ? 5 : 3.6;

  return liftToContrast(
    background,
    hue,
    randomInteger(96, 100),
    randomInteger(lightnessRange[0], lightnessRange[1]),
    targetContrast,
    [28, 92],
  );
}

// Steps lightness away from the background, within limits, until the color
// reaches the target contrast.
function liftToContrast(
  background: ColorContext,
  hue: number,
  saturation: number,
  startLightness: number,
  targetContrast: number,
  [minimum, maximum]: LightnessRange,
) {
  const adjustmentDirection = background.isLight ? -1 : 1;
  const backgroundRgb = parseHexColor(background.hex);
  let lightness = startLightness;
  let color = hslToHex(hue, saturation, lightness);

  for (let adjustment = 0; adjustment < 8; adjustment += 1) {
    if (getContrastRatio(parseHexColor(color), backgroundRgb) >= targetContrast) {
      break;
    }

    const nextLightness = clamp(
      lightness + adjustmentDirection * 4,
      minimum,
      maximum,
    );

    if (nextLightness === lightness) {
      break;
    }

    lightness = nextLightness;
    color = hslToHex(hue, saturation, lightness);
  }

  return color;
}

import {
  getContrastRatio,
  hslToHex,
  parseHexColor,
} from '../utilities/colorUtils';
import { clamp } from '../utilities/numberUtils';
import type { ColorContext } from '../utilities/paletteUtils';
import { randomInteger } from '../utilities/randomUtils';

// Colors for visual style palettes and layer styles, measured against the
// background (see the roles in visualRecipePalette.ts).
export type VisualFamilyLayer = 'age' | 'trails';

type PlasmaEnergy = 'anchor' | 'peak';
type VisualAccentIntensity = 'bright' | 'mid';

export function createVisualFamilyAccentColor(
  background: ColorContext,
  hue: number,
  intensity: VisualAccentIntensity,
) {
  const saturation = intensity === 'bright'
    ? randomInteger(76, 100)
    : randomInteger(42, 84);
  const lightness = intensity === 'bright'
    ? background.isLight
      ? randomInteger(18, 44)
      : randomInteger(62, 94)
    : background.isLight
      ? randomInteger(28, 58)
      : randomInteger(30, 68);

  return hslToHex(hue, saturation, lightness);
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
  background: ColorContext,
  hue: number,
  energy: PlasmaEnergy,
) {
  const saturation = randomInteger(96, 100);
  const lightnessRange = background.isLight
    ? energy === 'peak' ? [52, 64] : [38, 48]
    : energy === 'peak' ? [76, 88] : [60, 72];
  const targetContrast = background.isLight
    ? energy === 'peak' ? 1.8 : 2.4
    : energy === 'peak' ? 5 : 3.6;
  const adjustmentDirection = background.isLight ? -1 : 1;
  const backgroundRgb = parseHexColor(background.hex);
  let lightness = randomInteger(lightnessRange[0], lightnessRange[1]);
  let color = hslToHex(hue, saturation, lightness);

  for (let adjustment = 0; adjustment < 8; adjustment += 1) {
    if (getContrastRatio(parseHexColor(color), backgroundRgb) >= targetContrast) {
      break;
    }

    const nextLightness = clamp(
      lightness + adjustmentDirection * 4,
      28,
      92,
    );

    if (nextLightness === lightness) {
      break;
    }

    lightness = nextLightness;
    color = hslToHex(hue, saturation, lightness);
  }

  return color;
}

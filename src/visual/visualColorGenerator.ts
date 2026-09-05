import { hslToHex } from '../utilities/colorUtils';
import { clamp } from '../utilities/numberUtils';
import type { ColorContext } from '../utilities/paletteUtils';
import { randomInteger } from '../utilities/randomUtils';

export function createNearBackgroundColor(
  background: ColorContext,
  lightnessOffsetMagnitude = 10,
) {
  const lightnessOffset = background.isLight
    ? -lightnessOffsetMagnitude
    : lightnessOffsetMagnitude;
  const saturation = clamp(
    background.hsl.saturation + randomInteger(-8, 12),
    0,
    100,
  );

  return hslToHex(
    background.hsl.hue + randomInteger(-10, 10),
    saturation,
    clamp(background.hsl.lightness + lightnessOffset, 0, 100),
  );
}

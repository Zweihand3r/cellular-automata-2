import type { AgeGradientStop } from '../constants/visualPresets';
import {
  getContrastRatio,
  getRelativeLuminance,
  hslToHex,
  parseHexColor,
  rgbToHsl,
} from '../utilities/colorUtils';
import { choose, randomInteger } from '../utilities/randomUtils';

export function createRandomMonoColor(
  backgroundColor: string,
  ageGradientStops: AgeGradientStop[],
) {
  const background = parseHexColor(backgroundColor);
  const backgroundLuminance = getRelativeLuminance(background);
  const candidates = ageGradientStops
    .map((stop) => parseHexColor(stop.color))
    .sort(
      (left, right) =>
        Math.abs(getRelativeLuminance(right) - backgroundLuminance) -
        Math.abs(getRelativeLuminance(left) - backgroundLuminance),
    );
  const sourceColor = choose(candidates.slice(0, Math.min(3, candidates.length))) ?? {
    red: 255,
    green: 255,
    blue: 255,
  };
  const sourceHsl = rgbToHsl(sourceColor);
  const targetLightness =
    backgroundLuminance > 0.52 ? randomInteger(12, 32) : randomInteger(68, 92);
  const targetSaturation = Math.max(
    48,
    Math.min(100, sourceHsl.saturation + randomInteger(-8, 14)),
  );
  const monoColor = hslToHex(
    sourceHsl.hue + randomInteger(-8, 8),
    targetSaturation,
    targetLightness,
  );

  return getContrastRatio(parseHexColor(monoColor), background) >= 3
    ? monoColor
    : hslToHex(sourceHsl.hue, targetSaturation, backgroundLuminance > 0.52 ? 8 : 96);
}

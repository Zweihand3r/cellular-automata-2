import type { AgeGradientStop } from '../constants/visualPresets';
import { hslToHex } from '../utilities/colorUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import { choose, randomInteger, rollChance } from '../utilities/randomUtils';
import { createNearBackgroundColor } from './visualColorGenerator';

// The Age stop-color shuffle: new colors on the current stops. Age styles
// live in layerGradientRandomizer.ts.
export type RandomAgeGradientStopColorsOptions = {
  backgroundColor: string;
  stops: AgeGradientStop[];
};

export function createRandomAgeGradientStopColors({
  backgroundColor,
  stops,
}: RandomAgeGradientStopColorsOptions) {
  const background = createColorContext(backgroundColor);
  const edgeStopsMatchBackground = stops.length > 2 && rollChance(0.55);

  return stops.map((stop, index) => {
    const isEdgeStop = index === 0 || index === stops.length - 1;
    const color =
      isEdgeStop && edgeStopsMatchBackground
        ? createNearBackgroundColor(background)
        : createAccentColor(background, index, index % 2 === 0 ? 'high' : 'medium');

    return {
      ...stop,
      color,
    };
  });
}

function createAccentColor(
  background: ColorContext,
  index: number,
  intensity: 'high' | 'medium' = 'high',
) {
  const saturation = intensity === 'high' ? randomInteger(78, 100) : randomInteger(62, 92);
  const lightness = background.isLight
    ? randomInteger(18, intensity === 'high' ? 44 : 52)
    : randomInteger(intensity === 'high' ? 56 : 38, intensity === 'high' ? 78 : 68);

  return hslToHex(pickPaletteHue(background, index), saturation, lightness);
}

function pickPaletteHue(background: ColorContext, index: number) {
  const hueOffsets = choose([
    [0, 32, 68],
    [0, 72, 144],
    [0, 120, 240],
    [0, 180, 36],
    [0, -42, 54],
  ]);

  return background.paletteHue + hueOffsets[index % hueOffsets.length] + randomInteger(-14, 14);
}

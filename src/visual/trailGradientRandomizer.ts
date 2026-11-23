import type { AgeGradientStop } from '../constants/visualPresets';
import { hslToHex } from '../utilities/colorUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import { choose, randomInteger } from '../utilities/randomUtils';

// The Trails stop-color shuffle: new colors on the current stops. Trails
// styles live in layerGradientRandomizer.ts.
export type RandomTrailGradientStopColorsOptions = {
  backgroundColor: string;
  stops: AgeGradientStop[];
};

export function createRandomTrailGradientStopColors({
  backgroundColor,
  stops,
}: RandomTrailGradientStopColorsOptions) {
  const background = createColorContext(backgroundColor);

  return stops.map((stop, index) => {
    const terminalColor = stops[stops.length - 1]?.color.toLowerCase();
    const shouldReturnToBackground = terminalColor === background.hex.toLowerCase();

    if (index === stops.length - 1 && shouldReturnToBackground) {
      return { ...stop, color: background.hex };
    }

    return {
      ...stop,
      color:
        index === stops.length - 1
          ? createStainColor(background)
          : createTrailAccent(background, index),
    };
  });
}

function createTrailAccent(background: ColorContext, index: number) {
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

function createStainColor(background: ColorContext) {
  return hslToHex(
    background.paletteHue + choose([-28, 0, 28, 72]),
    randomInteger(46, 92),
    background.isLight ? randomInteger(18, 42) : randomInteger(34, 62),
  );
}

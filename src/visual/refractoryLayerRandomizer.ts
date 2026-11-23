import { RANDOMIZER_CONFIG, type RandomizerInstrumentId } from '../constants/randomizerConfig';
import type { AgeGradientStop } from '../constants/visualPresets';
import type { TrailOnset } from '../constants/visualLayers';
import {
  hslToHex,
  mixHexColors,
} from '../utilities/colorUtils';
import {
  sampleGradientColor,
  stopsFromColors,
} from '../utilities/gradientUtils';
import { clamp } from '../utilities/numberUtils';
import { createColorContext } from '../utilities/paletteUtils';
import {
  pickWeightedKey,
  randomInteger,
} from '../utilities/randomUtils';
import {
  createRandomColorOrder,
  fitColorSequence,
  sortColorsByBackgroundContrast,
} from './gradientColorReuse';
import {
  ensureVisibleHslColor,
  getRefractoryGradientStopCount,
  resampleColorPath,
  resolveRefractoryGradientEndpoints,
} from './refractoryGradientCore';

// Refractory bridges the end of Age to the start of Trails across the state
// count, so its styles name the path between them: Dip passes close to the
// background, Settle comes to rest in a residue, Detour passes through
// another hue.
export type RefractoryLayerStyleId = 'dip' | 'settle' | 'detour';

export type RefractoryLayerStyleOption = {
  id: RefractoryLayerStyleId;
  label: string;
};

export type RefractoryLayerGradientOptions = {
  instrumentId: RandomizerInstrumentId;
  ageGradientStops: AgeGradientStop[];
  backgroundColor: string;
  monoColor: string;
  stateCount: number;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
  style?: RefractoryLayerStyleId;
  sourceColors?: readonly string[];
};

export type RefractoryLayerStopColorsOptions =
  RefractoryLayerGradientOptions & {
    stops: AgeGradientStop[];
  };

export type RandomRefractoryLayerGradient = {
  refractoryGradientStops: AgeGradientStop[];
};

export const REFRACTORY_LAYER_STYLES: RefractoryLayerStyleOption[] = [
  { id: 'dip', label: 'Dip' },
  { id: 'settle', label: 'Settle' },
  { id: 'detour', label: 'Detour' },
];

export function createRandomRefractoryLayerGradient(
  options: RefractoryLayerGradientOptions,
): RandomRefractoryLayerGradient {
  const stopCount = getRefractoryGradientStopCount(options.stateCount, 7);
  const colors = createContextualSequence(options, stopCount);

  return {
    refractoryGradientStops: stopsFromColors(
      colors,
      colors.map((_, index) => (
        Math.round(index / (colors.length - 1) * 100)
      )),
    ),
  };
}

export function createRandomRefractoryLayerGradientStopColors({
  stops,
  ...options
}: RefractoryLayerStopColorsOptions): AgeGradientStop[] {
  if (stops.length === 0) {
    return [];
  }

  const sequence = createContextualSequence(
    options,
    Math.max(2, stops.length),
  );
  const sequenceStops = stopsFromColors(
    sequence,
    sequence.map((_, index) => (
      Math.round(index / (sequence.length - 1) * 100)
    )),
  );

  return stops.map((stop) => ({
    ...stop,
    color: sampleGradientColor(sequenceStops, stop.position),
  }));
}

function createContextualSequence(
  options: RefractoryLayerGradientOptions,
  count: number,
) {
  const { entryColor, exitColor } = resolveAnchors(options);
  const style = options.style ?? pickWeightedKey(
    RANDOMIZER_CONFIG[options.instrumentId].visual.refractoryArchetypeWeights,
  );
  if (options.sourceColors) {
    return createReusedContextualSequence(
      style,
      entryColor,
      exitColor,
      options.backgroundColor,
      options.sourceColors,
      count,
    );
  }
  const anchors = createStyleAnchors(
    style,
    entryColor,
    exitColor,
    options.backgroundColor,
  );

  return resampleColorPath(anchors, count);
}

function createReusedContextualSequence(
  style: RefractoryLayerStyleId,
  entryColor: string,
  exitColor: string,
  backgroundColor: string,
  sourceColors: readonly string[],
  count: number,
) {
  const contextualColors = new Set([
    entryColor.toLowerCase(),
    exitColor.toLowerCase(),
  ]);
  const internalColors = sourceColors.filter(
    (color) => !contextualColors.has(color.toLowerCase()),
  );
  const palette = internalColors.length > 0
    ? internalColors
    : sourceColors;
  let orderedColors: string[];

  switch (style) {
    case 'dip':
      orderedColors = sortColorsByBackgroundContrast(
        palette,
        backgroundColor,
        'descending',
      );
      break;
    case 'settle': {
      orderedColors = createRandomColorOrder(palette);
      const residue = orderedColors[orderedColors.length - 1];

      if (residue) {
        orderedColors.push(residue);
      }
      break;
    }
    case 'detour':
      orderedColors = createRandomColorOrder(palette);
      break;
  }

  return fitColorSequence(
    [entryColor, ...orderedColors, exitColor],
    count,
  );
}

function resolveAnchors(options: RefractoryLayerGradientOptions) {
  const { entryColorCandidate, exitColor } =
    resolveRefractoryGradientEndpoints(options);

  return {
    entryColor: ensureVisibleHslColor(
      entryColorCandidate,
      options.backgroundColor,
      {
        darkBackgroundLightness: 82,
        lightBackgroundLightness: 18,
        minimumContrast: 2.2,
        minimumSaturation: 48,
      },
    ),
    exitColor,
  };
}

function createStyleAnchors(
  style: RefractoryLayerStyleId,
  entryColor: string,
  exitColor: string,
  backgroundColor: string,
) {
  const residue = mixHexColors(
    backgroundColor,
    mixHexColors(entryColor, exitColor, 0.5),
    0.18,
  );

  switch (style) {
    case 'dip':
      return [
        entryColor,
        mixHexColors(entryColor, residue, 0.72),
        residue,
        exitColor,
      ];
    case 'settle':
      return [
        entryColor,
        mixHexColors(entryColor, residue, 0.68),
        mixHexColors(residue, exitColor, 0.12),
        mixHexColors(residue, exitColor, 0.26),
        exitColor,
      ];
    case 'detour': {
      const entry = createColorContext(entryColor);
      const exit = createColorContext(exitColor);
      const detourHue = interpolateHue(
        entry.hsl.hue,
        exit.hsl.hue,
        0.5,
      ) + randomInteger(-18, 18);
      const detour = hslToHex(
        detourHue,
        clamp(
          (entry.hsl.saturation + exit.hsl.saturation) / 2,
          28,
          88,
        ),
        clamp(
          (entry.hsl.lightness + exit.hsl.lightness) / 2,
          18,
          82,
        ),
      );

      return [
        entryColor,
        mixHexColors(entryColor, detour, 0.58),
        mixHexColors(detour, exitColor, 0.58),
        exitColor,
      ];
    }
  }
}

function interpolateHue(
  from: number,
  to: number,
  progress: number,
) {
  const delta = ((to - from + 540) % 360) - 180;

  return from + delta * progress;
}

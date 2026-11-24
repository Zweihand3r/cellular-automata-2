import {
  createGradientDistributionPositions,
  type AgeGradientStop,
  type GradientDistributionPresetId,
} from '../constants/visualPresets';
import type { TrailOnset } from '../constants/visualLayers';
import {
  getContrastRatio,
  getRelativeLuminance,
  hslToHex,
  mixHexColors,
  parseHexColor,
} from '../utilities/colorUtils';
import { stopsFromColors } from '../utilities/gradientUtils';
import {
  createColorContext,
  type ColorContext,
} from '../utilities/paletteUtils';
import { choose, randomInteger } from '../utilities/randomUtils';
import {
  ensureVisibleHslColor,
  getRefractoryGradientStopCount,
  pickSwatchNearHue,
  resampleColorPath,
  resolveRefractoryGradientEndpoints,
} from './refractoryGradientCore';

// The refractory color paths visual styles bridge Age and Trails with, named
// for the style each was made for; every recipe names the one it uses. Their
// accents are the layers' swatches nearest the hues each path asks for.
export type VisualFamilyRefractoryBridgeId =
  | 'cycle'
  | 'rise-fall'
  | 'flare-echo'
  | 'loop-fade'
  | 'burn-in'
  | 'divergence'
  | 'plasma'
  | 'polarity'
  | 'heatmap';

export type VisualFamilyRefractoryOptions = {
  ageGradientStops: AgeGradientStop[];
  bridge: VisualFamilyRefractoryBridgeId;
  backgroundColor: string;
  monoColor: string;
  paletteMode?: 'color' | 'tonal';
  stateCount: number;
  // The swatches Age and Trails use: each accent takes the one nearest its
  // hue. Omitted: accents are drawn.
  swatches?: readonly string[];
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
};

type RefractoryContext = {
  background: ColorContext;
  entryColor: string;
  exitColor: string;
  swatches?: readonly string[];
};

const MAX_FAMILY_REFRACTORY_STOPS = 7;
const MIN_VISIBLE_CONTRAST = 3;
const VISIBLE_COLOR_OPTIONS = {
  darkBackgroundLightness: 88,
  lightBackgroundLightness: 12,
  minimumContrast: MIN_VISIBLE_CONTRAST,
  minimumSaturation: 56,
};

const REFRACTORY_DISTRIBUTION_BY_BRIDGE: Record<
  VisualFamilyRefractoryBridgeId,
  GradientDistributionPresetId
> = {
  'burn-in': 'bloom',
  cycle: 'pulse',
  divergence: 'even',
  'flare-echo': 'flash',
  heatmap: 'bloom',
  'loop-fade': 'comet',
  plasma: 'pulse',
  polarity: 'snap',
  'rise-fall': 'even',
};

export function createVisualFamilyRefractoryGradient({
  ageGradientStops,
  bridge,
  backgroundColor,
  monoColor,
  paletteMode = 'color',
  stateCount,
  swatches,
  trailGradientStops,
  trailLength,
  trailLoop,
  trailOnset,
}: VisualFamilyRefractoryOptions) {
  const background = createColorContext(backgroundColor);
  const { entryColorCandidate, exitColor } = resolveRefractoryGradientEndpoints({
    ageGradientStops,
    monoColor,
    stateCount,
    trailGradientStops,
    trailLength,
    trailLoop,
    trailOnset,
  });
  const entryColor = paletteMode === 'tonal'
    ? ensureVisibleTonalColor(entryColorCandidate, background)
    : ensureVisibleHslColor(
        entryColorCandidate,
        background.hex,
        VISIBLE_COLOR_OPTIONS,
      );
  const context = { background, entryColor, exitColor, swatches };
  // Neighbouring accents can land on the same swatch.
  const anchors = removeRepeatedColors(
    paletteMode === 'tonal'
      ? createTonalRefractoryAnchors(bridge, context)
      : createRefractoryAnchors(bridge, context),
  );
  const colors = resampleColorPath(
    anchors,
    getRefractoryGradientStopCount(
      stateCount,
      MAX_FAMILY_REFRACTORY_STOPS,
    ),
  );

  return stopsFromColors(
    colors,
    createGradientDistributionPositions(
      colors.length,
      REFRACTORY_DISTRIBUTION_BY_BRIDGE[bridge],
    ),
  );
}

function createTonalRefractoryAnchors(
  bridge: VisualFamilyRefractoryBridgeId,
  context: RefractoryContext,
) {
  const { background, entryColor, exitColor } = context;
  const foreground = getTonalForeground(background);
  const tone = (amount: number) => (
    mixHexColors(background.hex, foreground, amount)
  );

  switch (bridge) {
    case 'burn-in':
      return [entryColor, tone(0.32), tone(0.68), tone(0.92), exitColor];
    case 'cycle':
      return [
        entryColor,
        tone(0.86),
        tone(0.18),
        tone(0.66),
        tone(0.34),
        exitColor,
      ];
    case 'divergence':
      return [entryColor, tone(0.26), tone(0.92), tone(0.48), exitColor];
    case 'flare-echo':
      return [entryColor, foreground, tone(0.12), tone(0.72), exitColor];
    case 'heatmap':
      return [
        entryColor,
        tone(0.24),
        tone(0.54),
        tone(0.92),
        tone(0.4),
        exitColor,
      ];
    case 'loop-fade':
      return [
        entryColor,
        tone(0.76),
        entryColor,
        tone(0.42),
        mixHexColors(entryColor, exitColor, 0.68),
        exitColor,
      ];
    case 'plasma':
      return [
        entryColor,
        tone(0.22),
        tone(0.78),
        tone(0.38),
        tone(0.9),
        exitColor,
      ];
    case 'polarity':
      return [entryColor, foreground, background.hex, foreground, exitColor];
    case 'rise-fall':
      return [entryColor, tone(0.44), tone(0.94), tone(0.44), exitColor];
  }
}

function createRefractoryAnchors(
  bridge: VisualFamilyRefractoryBridgeId,
  context: RefractoryContext,
) {
  const { background, entryColor, exitColor, swatches } = context;
  const entryHue = createColorContext(entryColor).hsl.hue;
  const exitHue = createColorContext(exitColor).hsl.hue;
  // An accent is the swatch nearest its hue, made visible if it is not; with
  // no swatches, one is drawn.
  const accent = (
    hue: number,
    intensity: 'balanced' | 'bright' = 'bright',
  ) => (
    swatches && swatches.length > 0
      ? ensureVisibleHslColor(
          pickSwatchNearHue(swatches, hue, [entryColor, exitColor]),
          background.hex,
          VISIBLE_COLOR_OPTIONS,
        )
      : createAccentColor(background, hue, intensity)
  );

  switch (bridge) {
    case 'burn-in':
      return [
        entryColor,
        accent(entryHue + 18, 'balanced'),
        accent(entryHue + 54),
        accent(entryHue + 104),
        exitColor,
      ];
    case 'cycle':
      return [
        entryColor,
        accent(entryHue + 72),
        accent(entryHue + 154),
        accent(entryHue + 238),
        accent(entryHue + 310),
        exitColor,
      ];
    case 'divergence':
      return [
        entryColor,
        accent(entryHue + 82),
        accent(entryHue + 176),
        accent(exitHue - 68),
        exitColor,
      ];
    case 'flare-echo':
      return [
        entryColor,
        accent(entryHue + randomInteger(-14, 18)),
        mixHexColors(entryColor, background.hex, 0.72),
        accent(exitHue + randomInteger(-18, 18), 'balanced'),
        exitColor,
      ];
    case 'heatmap':
      return [
        entryColor,
        accent(choose([356, 4, 10])),
        accent(randomInteger(18, 32)),
        accent(randomInteger(42, 58)),
        accent(randomInteger(184, 214), 'balanced'),
        exitColor,
      ];
    case 'loop-fade':
      return [
        entryColor,
        accent(entryHue + 52),
        entryColor,
        accent(entryHue + 112, 'balanced'),
        mixHexColors(entryColor, exitColor, 0.68),
        exitColor,
      ];
    case 'plasma':
      return [
        entryColor,
        accent(entryHue + 64),
        accent(entryHue + 142),
        accent(entryHue + 224),
        accent(entryHue + 306),
        exitColor,
      ];
    case 'polarity': {
      const opposite = accent(entryHue + 180);

      return [entryColor, opposite, entryColor, opposite, exitColor];
    }
    case 'rise-fall':
      return [
        entryColor,
        accent(entryHue + 22, 'balanced'),
        accent(entryHue + 74),
        accent(entryHue + 28, 'balanced'),
        exitColor,
      ];
  }
}

function createAccentColor(
  background: ColorContext,
  hue: number,
  intensity: 'balanced' | 'bright',
) {
  const saturation = intensity === 'bright'
    ? randomInteger(78, 100)
    : randomInteger(54, 88);
  const lightness = background.isLight
    ? randomInteger(12, intensity === 'bright' ? 34 : 44)
    : randomInteger(intensity === 'bright' ? 68 : 56, 92);

  return ensureVisibleHslColor(
    hslToHex(hue + randomInteger(-7, 7), saturation, lightness),
    background.hex,
    VISIBLE_COLOR_OPTIONS,
  );
}

function ensureVisibleTonalColor(color: string, background: ColorContext) {
  if (
    getContrastRatio(
      parseHexColor(color),
      parseHexColor(background.hex),
    ) >= MIN_VISIBLE_CONTRAST
  ) {
    return color;
  }

  const foreground = getTonalForeground(background);

  for (let step = 1; step <= 10; step += 1) {
    const candidate = mixHexColors(color, foreground, step / 10);

    if (
      getContrastRatio(
        parseHexColor(candidate),
        parseHexColor(background.hex),
      ) >= MIN_VISIBLE_CONTRAST
    ) {
      return candidate;
    }
  }

  return foreground;
}

function getTonalForeground(background: ColorContext) {
  return getRelativeLuminance(parseHexColor(background.hex)) > 0.35
    ? '#000000'
    : '#ffffff';
}

function removeRepeatedColors(colors: readonly string[]) {
  return colors.filter((color, index) => (
    index === 0 || color.toLowerCase() !== colors[index - 1].toLowerCase()
  ));
}

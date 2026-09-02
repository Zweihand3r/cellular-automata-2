import { type AgeGradientStop } from '../constants/visualPresets';
import type { VisualCompositionId } from '../constants/visualCompositions';
import {
  getRelativeLuminance,
  mixHexColors,
  parseHexColor,
} from '../utilities/colorUtils';
import { choose, randomInteger } from '../utilities/randomUtils';
import { createGradientStopsWithRandomDistribution } from './gradientDistributionGenerator';
import {
  createPulsingGradientStops,
  PULSING_GRADIENT_TOPOLOGIES,
} from './pulsingGradientGenerator';

export type TonalGradientStyleId =
  | 'contrast'
  | 'rise'
  | 'pulse'
  | 'flare'
  | 'fade'
  | 'echo'
  | 'rise-fall'
  | 'flare-echo'
  | 'loop-fade';

export type TonalGradientStyleSelection = 'any' | TonalGradientStyleId;
export type TonalGradientProfile = 'default' | 'structured';

export type TonalGradientStyleOption = {
  id: TonalGradientStyleId;
  label: string;
};

// Image seeds can reuse the same tonal value maps with their sampled hues later.
export type TonalGradientPurpose = 'lineage';

export type TonalGradientVisual = {
  backgroundColor: string;
  monoColor: string;
  baseCompositionId: VisualCompositionId;
  style: TonalGradientStyleId;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

type TonalGradientPatch = Omit<TonalGradientVisual, 'style'>;

export type TonalGradientOptions = {
  backgroundColor?: string;
  style: TonalGradientStyleSelection;
  profile?: TonalGradientProfile;
  purpose: TonalGradientPurpose;
};

type TonalPalette = {
  background: string;
  foreground: string;
  middle: string;
  nearBackground: string;
};

const TONAL_BACKGROUND_COLOR = '#000000';
const TONAL_FOREGROUND_COLOR = '#ffffff';
const STRUCTURED_TONAL_STYLES: readonly TonalGradientStyleId[] = [
  'contrast',
  'rise',
  'flare',
  'rise-fall',
];

export const TONAL_GRADIENT_STYLES: readonly TonalGradientStyleOption[] = [
  { id: 'contrast', label: 'Contrast' },
  { id: 'rise', label: 'Rise' },
  { id: 'pulse', label: 'Pulse' },
  { id: 'flare', label: 'Flare' },
  { id: 'fade', label: 'Fade' },
  { id: 'echo', label: 'Echo' },
  { id: 'rise-fall', label: 'Rise/Fall' },
  { id: 'flare-echo', label: 'Flare Echo' },
  { id: 'loop-fade', label: 'Loop/Fade' },
];

export function createTonalGradientVisual({
  backgroundColor,
  style,
  profile = 'default',
  purpose,
}: TonalGradientOptions): TonalGradientVisual {
  const resolvedStyle = resolveTonalGradientStyle(style, profile);

  switch (purpose) {
    case 'lineage': {
      const visual = createLineageTonalVisual(
        resolvedStyle,
        createTonalPalette(backgroundColor),
      );

      const profiledVisual = profile === 'structured'
        ? applyStructuredTonalProfile(visual, resolvedStyle)
        : visual;

      return { ...profiledVisual, style: resolvedStyle };
    }
  }
}

function resolveTonalGradientStyle(
  style: TonalGradientStyleSelection,
  profile: TonalGradientProfile,
): TonalGradientStyleId {
  if (style !== 'any') {
    return style;
  }

  if (profile === 'structured') {
    return choose(STRUCTURED_TONAL_STYLES);
  }

  return choose(TONAL_GRADIENT_STYLES).id;
}

function applyStructuredTonalProfile(
  visual: TonalGradientPatch,
  style: TonalGradientStyleId,
): TonalGradientPatch {
  const hasLoopingAge = style === 'pulse' || style === 'loop-fade';

  return {
    ...visual,
    ageLength: hasLoopingAge
      ? randomInteger(12, 40)
      : randomInteger(6, 28),
    trailLength: randomInteger(24, 72),
  };
}

function createLineageTonalVisual(
  style: TonalGradientStyleId,
  palette: TonalPalette,
): TonalGradientPatch {
  switch (style) {
    case 'contrast':
      return createVisual({
        palette,
        baseCompositionId: 'base-only',
        ageGradientStops: createFlatStops(palette),
        ageLength: randomInteger(96, 180),
        ageLoop: false,
        trailGradientStops: createGradientStopsWithRandomDistribution(
          createFadeColors(palette),
          ['hold-end', 'even'],
        ),
        trailLength: randomInteger(110, 220),
        trailLoop: false,
      });
    case 'rise':
      return createVisual({
        palette,
        baseCompositionId: 'age',
        ageGradientStops: createGradientStopsWithRandomDistribution(
          createRiseColors(palette),
          ['bloom', 'hold-start', 'even'],
        ),
        ageLength: randomInteger(160, 255),
        ageLoop: false,
        trailGradientStops: createGradientStopsWithRandomDistribution(
          createFadeColors(palette),
          ['hold-end', 'comet', 'even'],
        ),
        trailLength: randomInteger(110, 255),
        trailLoop: false,
      });
    case 'pulse':
      return createVisual({
        palette,
        baseCompositionId: 'age',
        ageGradientStops: createPulseStops(palette),
        ageLength: randomInteger(48, 140),
        ageLoop: true,
        trailGradientStops: createGradientStopsWithRandomDistribution(
          createFadeColors(palette),
          ['hold-end', 'even'],
        ),
        trailLength: randomInteger(110, 255),
        trailLoop: false,
      });
    case 'flare':
      return createVisual({
        palette,
        baseCompositionId: 'age',
        ageGradientStops: createGradientStopsWithRandomDistribution(
          createFlareColors(palette),
          ['flash', 'hold-end', 'even', 'comet'],
        ),
        ageLength: randomInteger(100, 255),
        ageLoop: false,
        trailGradientStops: createGradientStopsWithRandomDistribution(
          createFadeColors(palette),
          ['hold-end', 'even'],
        ),
        trailLength: randomInteger(110, 255),
        trailLoop: false,
      });
    case 'fade':
      return createVisual({
        palette,
        baseCompositionId: 'trails',
        ageGradientStops: createFlatStops(palette),
        ageLength: randomInteger(100, 220),
        ageLoop: false,
        trailGradientStops: createGradientStopsWithRandomDistribution(
          createFadeColors(palette),
          ['hold-end', 'comet', 'even'],
        ),
        trailLength: randomInteger(110, 255),
        trailLoop: false,
      });
    case 'echo':
      return createVisual({
        palette,
        baseCompositionId: 'trails',
        ageGradientStops: createFlatStops(palette),
        ageLength: randomInteger(100, 220),
        ageLoop: false,
        trailGradientStops: createPulseStops(palette),
        trailLength: randomInteger(80, 190),
        trailLoop: true,
      });
    case 'rise-fall':
      return createVisual({
        palette,
        baseCompositionId: 'age-trails',
        ageGradientStops: createGradientStopsWithRandomDistribution(
          createRiseColors(palette),
          ['bloom', 'hold-start', 'even'],
        ),
        ageLength: randomInteger(150, 320),
        ageLoop: false,
        trailGradientStops: createGradientStopsWithRandomDistribution(
          createFadeColors(palette),
          ['hold-end', 'comet', 'even'],
        ),
        trailLength: randomInteger(180, 380),
        trailLoop: false,
      });
    case 'flare-echo':
      return createVisual({
        palette,
        baseCompositionId: 'age-trails',
        ageGradientStops: createGradientStopsWithRandomDistribution(
          createFlareColors(palette),
          ['flash', 'snap', 'hold-end'],
        ),
        ageLength: randomInteger(48, 132),
        ageLoop: false,
        trailGradientStops: createPulseStops(palette),
        trailLength: randomInteger(100, 230),
        trailLoop: true,
      });
    case 'loop-fade':
      return createVisual({
        palette,
        baseCompositionId: 'age-trails',
        ageGradientStops: createPulseStops(palette),
        ageLength: randomInteger(88, 220),
        ageLoop: true,
        trailGradientStops: createGradientStopsWithRandomDistribution(
          createFadeColors(palette),
          ['flash', 'hold-end', 'even'],
        ),
        trailLength: randomInteger(140, 340),
        trailLoop: false,
      });
  }
}

function createVisual({
  palette,
  baseCompositionId,
  ageGradientStops,
  ageLength,
  ageLoop,
  trailGradientStops,
  trailLength,
  trailLoop,
}: {
  palette: TonalPalette;
  baseCompositionId: VisualCompositionId;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
}): TonalGradientPatch {
  return {
    backgroundColor: palette.background,
    monoColor: palette.foreground,
    baseCompositionId,
    ageGradientStops,
    ageLength,
    ageLoop,
    trailGradientStops,
    trailLength,
    trailLoop,
  };
}

function createTonalPalette(
  backgroundColor = TONAL_BACKGROUND_COLOR,
): TonalPalette {
  const foreground = getRelativeLuminance(parseHexColor(backgroundColor)) > 0.35
    ? TONAL_BACKGROUND_COLOR
    : TONAL_FOREGROUND_COLOR;

  return {
    background: backgroundColor,
    foreground,
    middle: mixHexColors(
      backgroundColor,
      foreground,
      randomInteger(40, 62) / 100,
    ),
    nearBackground: mixHexColors(
      backgroundColor,
      foreground,
      randomInteger(8, 22) / 100,
    ),
  };
}

function createRiseColors(palette: TonalPalette) {
  const colorCount = randomInteger(4, 6);

  return Array.from({ length: colorCount }, (_, index) => {
    if (index === 0) {
      return palette.background;
    }

    if (index === colorCount - 1) {
      return palette.foreground;
    }

    return mixHexColors(
      palette.background,
      palette.foreground,
      index / (colorCount - 1),
    );
  });
}

function createFlareColors(palette: TonalPalette) {
  const colorCount = randomInteger(3, 5);

  return Array.from({ length: colorCount }, (_, index) => {
    if (index === 0) {
      return palette.foreground;
    }

    if (index === colorCount - 1) {
      return palette.background;
    }

    return mixHexColors(
      palette.foreground,
      palette.background,
      index / (colorCount - 1),
    );
  });
}

function createPulseStops(palette: TonalPalette): AgeGradientStop[] {
  return createPulsingGradientStops({
    backgroundColor: palette.background,
    createAccentColor: () => palette.foreground,
    topology: choose(PULSING_GRADIENT_TOPOLOGIES),
  });
}

function createFadeColors(palette: TonalPalette) {
  return [
    palette.foreground,
    palette.middle,
    palette.nearBackground,
    palette.background,
  ];
}

function createFlatStops(palette: TonalPalette): AgeGradientStop[] {
  return [
    { color: palette.foreground, position: 0 },
    { color: palette.foreground, position: 100 },
  ];
}

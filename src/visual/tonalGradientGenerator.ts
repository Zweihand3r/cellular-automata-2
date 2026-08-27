import {
  applyGradientTimingPreset,
  type AgeGradientStop,
  type GradientTimingPresetId,
} from '../constants/visualPresets';
import type { VisualCompositionId } from '../constants/visualCompositions';
import {
  getRelativeLuminance,
  mixHexColors,
  parseHexColor,
} from '../utilities/colorUtils';
import { createJitteredPositions } from '../utilities/gradientUtils';
import { choose, randomInteger, rollChance } from '../utilities/randomUtils';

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
        trailGradientStops: createFadeStops(palette),
        trailLength: randomInteger(110, 220),
        trailLoop: false,
      });
    case 'rise':
      return createVisual({
        palette,
        baseCompositionId: 'age',
        ageGradientStops: applyTiming(
          createRiseStops(palette),
          choose(['bloom', 'hold-start', 'even']),
        ),
        ageLength: randomInteger(160, 255),
        ageLoop: false,
        trailGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'comet', 'even']),
        ),
        trailLength: randomInteger(110, 255),
        trailLoop: false,
      });
    case 'pulse':
      return createVisual({
        palette,
        baseCompositionId: 'age',
        ageGradientStops: applyTiming(
          createPulseStops(palette),
          choose(['pulse', 'snap', 'flash', 'even']),
        ),
        ageLength: randomInteger(48, 140),
        ageLoop: true,
        trailGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'even']),
        ),
        trailLength: randomInteger(110, 255),
        trailLoop: false,
      });
    case 'flare':
      return createVisual({
        palette,
        baseCompositionId: 'age',
        ageGradientStops: applyTiming(
          createFlareStops(palette),
          choose(['flash', 'hold-end', 'even', 'comet']),
        ),
        ageLength: randomInteger(100, 255),
        ageLoop: false,
        trailGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'even']),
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
        trailGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'comet', 'even']),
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
        trailGradientStops: applyTiming(
          createPulseStops(palette),
          choose(['pulse', 'comet', 'snap']),
        ),
        trailLength: randomInteger(80, 190),
        trailLoop: rollChance(0.12),
      });
    case 'rise-fall':
      return createVisual({
        palette,
        baseCompositionId: 'age-trails',
        ageGradientStops: applyTiming(
          createRiseStops(palette),
          choose(['bloom', 'hold-start', 'even']),
        ),
        ageLength: randomInteger(150, 320),
        ageLoop: false,
        trailGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'comet', 'even']),
        ),
        trailLength: randomInteger(180, 380),
        trailLoop: false,
      });
    case 'flare-echo':
      return createVisual({
        palette,
        baseCompositionId: 'age-trails',
        ageGradientStops: applyTiming(
          createFlareStops(palette),
          choose(['flash', 'snap', 'hold-end']),
        ),
        ageLength: randomInteger(48, 132),
        ageLoop: false,
        trailGradientStops: applyTiming(
          createPulseStops(palette),
          choose(['pulse', 'comet', 'snap']),
        ),
        trailLength: randomInteger(100, 230),
        trailLoop: rollChance(0.16),
      });
    case 'loop-fade':
      return createVisual({
        palette,
        baseCompositionId: 'age-trails',
        ageGradientStops: applyTiming(
          createPulseStops(palette),
          choose(['pulse', 'comet', 'even']),
        ),
        ageLength: randomInteger(88, 220),
        ageLoop: true,
        trailGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['flash', 'hold-end', 'even']),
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

function createRiseStops(palette: TonalPalette) {
  const positions = createJitteredPositions(randomInteger(4, 6), 6);

  return positions.map((position, index) => {
    if (index === 0) {
      return { color: palette.background, position };
    }

    if (index === positions.length - 1) {
      return { color: palette.foreground, position };
    }

    return {
      color: mixHexColors(
        palette.background,
        palette.foreground,
        index / (positions.length - 1),
      ),
      position,
    };
  });
}

function createFlareStops(palette: TonalPalette) {
  const positions = createJitteredPositions(randomInteger(3, 5), 8);

  return positions.map((position, index) => {
    if (index === 0) {
      return { color: palette.foreground, position };
    }

    if (index === positions.length - 1) {
      return { color: palette.background, position };
    }

    return {
      color: mixHexColors(
        palette.foreground,
        palette.background,
        index / (positions.length - 1),
      ),
      position,
    };
  });
}

function createPulseStops(palette: TonalPalette): AgeGradientStop[] {
  const template = choose(['banded', 'sweep', 'hybrid'] as const);
  const background = palette.background;
  const tone = palette.foreground;

  if (template === 'banded') {
    return [
      { color: background, position: 0 },
      { color: tone, position: randomInteger(12, 20) },
      { color: background, position: randomInteger(28, 36) },
      { color: tone, position: randomInteger(48, 60) },
      { color: background, position: randomInteger(68, 78) },
      { color: tone, position: randomInteger(82, 92) },
      { color: background, position: 100 },
    ];
  }

  if (template === 'sweep') {
    return [
      { color: background, position: 0 },
      { color: tone, position: randomInteger(18, 28) },
      { color: tone, position: randomInteger(42, 54) },
      { color: tone, position: randomInteger(68, 82) },
      { color: background, position: 100 },
    ];
  }

  return [
    { color: background, position: 0 },
    { color: tone, position: randomInteger(14, 24) },
    { color: tone, position: randomInteger(34, 48) },
    { color: background, position: randomInteger(56, 66) },
    { color: tone, position: randomInteger(76, 88) },
    { color: background, position: 100 },
  ];
}

function createFadeStops(palette: TonalPalette): AgeGradientStop[] {
  return [
    { color: palette.foreground, position: 0 },
    { color: palette.middle, position: randomInteger(18, 38) },
    { color: palette.nearBackground, position: randomInteger(58, 82) },
    { color: palette.background, position: 100 },
  ];
}

function createFlatStops(palette: TonalPalette): AgeGradientStop[] {
  return [
    { color: palette.foreground, position: 0 },
    { color: palette.foreground, position: 100 },
  ];
}

function applyTiming(stops: AgeGradientStop[], timingPreset: GradientTimingPresetId) {
  return applyGradientTimingPreset(stops, timingPreset);
}

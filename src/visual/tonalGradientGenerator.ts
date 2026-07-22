import {
  applyGradientTimingPreset,
  type AgeGradientStop,
  type GradientTimingPresetId,
  type ShadingMode,
} from '../constants/visualPresets';
import { hslToHex } from '../utilities/colorUtils';
import { createJitteredPositions } from '../utilities/gradientUtils';
import { lerp } from '../utilities/numberUtils';
import { choose, randomInteger, rollChance } from '../utilities/randomUtils';

export type TonalGradientArchetypeId =
  | 'contrast'
  | 'rise'
  | 'pulse'
  | 'flare'
  | 'fade'
  | 'echo'
  | 'rise-fall'
  | 'flare-echo'
  | 'loop-fade';

export type TonalGradientArchetypeSelection = 'any' | TonalGradientArchetypeId;
export type TonalGradientProfile = 'default' | 'structured';

export type TonalGradientArchetypeOption = {
  id: TonalGradientArchetypeId;
  label: string;
  shadingMode: ShadingMode;
};

// Image seeds can reuse the same tonal value maps with their sampled hues later.
export type TonalGradientPurpose = 'lineage';

export type TonalGradientVisual = {
  backgroundColor: string;
  monoColor: string;
  shadingMode: ShadingMode;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  decayAliveColor: string;
  decayGradientStops: AgeGradientStop[];
  decayLength: number;
  decayLoop: boolean;
};

export type TonalGradientOptions = {
  archetype: TonalGradientArchetypeSelection;
  profile?: TonalGradientProfile;
  purpose: TonalGradientPurpose;
};

type TonalPalette = {
  background: string;
  backgroundLightness: number;
  foreground: string;
  foregroundLightness: number;
  middle: string;
  nearBackground: string;
};

const TONAL_BACKGROUND_COLOR = '#000000';
const TONAL_FOREGROUND_COLOR = '#ffffff';
const STRUCTURED_TONAL_ARCHETYPES: readonly TonalGradientArchetypeId[] = [
  'contrast',
  'rise',
  'flare',
  'rise-fall',
];

export const TONAL_GRADIENT_ARCHETYPES: readonly TonalGradientArchetypeOption[] = [
  { id: 'contrast', label: 'Contrast', shadingMode: 'mono' },
  { id: 'rise', label: 'Rise', shadingMode: 'age' },
  { id: 'pulse', label: 'Pulse', shadingMode: 'age' },
  { id: 'flare', label: 'Flare', shadingMode: 'age' },
  { id: 'fade', label: 'Fade', shadingMode: 'decay' },
  { id: 'echo', label: 'Echo', shadingMode: 'decay' },
  { id: 'rise-fall', label: 'Rise/Fall', shadingMode: 'lifecycle' },
  { id: 'flare-echo', label: 'Flare Echo', shadingMode: 'lifecycle' },
  { id: 'loop-fade', label: 'Loop/Fade', shadingMode: 'lifecycle' },
];

export function createTonalGradientVisual({
  archetype,
  profile = 'default',
  purpose,
}: TonalGradientOptions): TonalGradientVisual {
  const resolvedArchetype = resolveTonalGradientArchetype(archetype, profile);

  switch (purpose) {
    case 'lineage': {
      const visual = createLineageTonalVisual(
        resolvedArchetype,
        createTonalPalette(),
      );

      return profile === 'structured'
        ? applyStructuredTonalProfile(visual, resolvedArchetype)
        : visual;
    }
  }
}

function resolveTonalGradientArchetype(
  archetype: TonalGradientArchetypeSelection,
  profile: TonalGradientProfile,
): TonalGradientArchetypeId {
  if (archetype !== 'any') {
    return archetype;
  }

  if (profile === 'structured') {
    return choose(STRUCTURED_TONAL_ARCHETYPES);
  }

  return choose(TONAL_GRADIENT_ARCHETYPES).id;
}

function applyStructuredTonalProfile(
  visual: TonalGradientVisual,
  archetype: TonalGradientArchetypeId,
): TonalGradientVisual {
  const hasLoopingAge = archetype === 'pulse' || archetype === 'loop-fade';

  return {
    ...visual,
    ageLength: hasLoopingAge
      ? randomInteger(12, 40)
      : randomInteger(6, 28),
    decayLength: randomInteger(24, 72),
  };
}

function createLineageTonalVisual(
  archetype: TonalGradientArchetypeId,
  palette: TonalPalette,
): TonalGradientVisual {
  switch (archetype) {
    case 'contrast':
      return createVisual({
        palette,
        shadingMode: 'mono',
        ageGradientStops: createFlatStops(palette),
        ageLength: randomInteger(96, 180),
        ageLoop: false,
        decayGradientStops: createFadeStops(palette),
        decayLength: randomInteger(110, 220),
        decayLoop: false,
      });
    case 'rise':
      return createVisual({
        palette,
        shadingMode: 'age',
        ageGradientStops: applyTiming(
          createRiseStops(palette),
          choose(['bloom', 'hold-start', 'even']),
        ),
        ageLength: randomInteger(160, 255),
        ageLoop: false,
        decayGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'comet', 'even']),
        ),
        decayLength: randomInteger(110, 255),
        decayLoop: false,
      });
    case 'pulse':
      return createVisual({
        palette,
        shadingMode: 'age',
        ageGradientStops: applyTiming(
          createPulseStops(palette),
          choose(['pulse', 'snap', 'flash', 'even']),
        ),
        ageLength: randomInteger(48, 140),
        ageLoop: true,
        decayGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'even']),
        ),
        decayLength: randomInteger(110, 255),
        decayLoop: false,
      });
    case 'flare':
      return createVisual({
        palette,
        shadingMode: 'age',
        ageGradientStops: applyTiming(
          createFlareStops(palette),
          choose(['flash', 'hold-end', 'even', 'comet']),
        ),
        ageLength: randomInteger(100, 255),
        ageLoop: false,
        decayGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'even']),
        ),
        decayLength: randomInteger(110, 255),
        decayLoop: false,
      });
    case 'fade':
      return createVisual({
        palette,
        shadingMode: 'decay',
        ageGradientStops: createFlatStops(palette),
        ageLength: randomInteger(100, 220),
        ageLoop: false,
        decayGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'comet', 'even']),
        ),
        decayLength: randomInteger(110, 255),
        decayLoop: false,
      });
    case 'echo':
      return createVisual({
        palette,
        shadingMode: 'decay',
        ageGradientStops: createFlatStops(palette),
        ageLength: randomInteger(100, 220),
        ageLoop: false,
        decayGradientStops: applyTiming(
          createPulseStops(palette),
          choose(['pulse', 'comet', 'snap']),
        ),
        decayLength: randomInteger(80, 190),
        decayLoop: rollChance(0.12),
      });
    case 'rise-fall':
      return createVisual({
        palette,
        shadingMode: 'lifecycle',
        ageGradientStops: applyTiming(
          createRiseStops(palette),
          choose(['bloom', 'hold-start', 'even']),
        ),
        ageLength: randomInteger(150, 320),
        ageLoop: false,
        decayGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['hold-end', 'comet', 'even']),
        ),
        decayLength: randomInteger(180, 380),
        decayLoop: false,
      });
    case 'flare-echo':
      return createVisual({
        palette,
        shadingMode: 'lifecycle',
        ageGradientStops: applyTiming(
          createFlareStops(palette),
          choose(['flash', 'snap', 'hold-end']),
        ),
        ageLength: randomInteger(48, 132),
        ageLoop: false,
        decayGradientStops: applyTiming(
          createPulseStops(palette),
          choose(['pulse', 'comet', 'snap']),
        ),
        decayLength: randomInteger(100, 230),
        decayLoop: rollChance(0.16),
      });
    case 'loop-fade':
      return createVisual({
        palette,
        shadingMode: 'lifecycle',
        ageGradientStops: applyTiming(
          createPulseStops(palette),
          choose(['pulse', 'comet', 'even']),
        ),
        ageLength: randomInteger(88, 220),
        ageLoop: true,
        decayGradientStops: applyTiming(
          createFadeStops(palette),
          choose(['flash', 'hold-end', 'even']),
        ),
        decayLength: randomInteger(140, 340),
        decayLoop: false,
      });
  }
}

function createVisual({
  palette,
  shadingMode,
  ageGradientStops,
  ageLength,
  ageLoop,
  decayGradientStops,
  decayLength,
  decayLoop,
}: {
  palette: TonalPalette;
  shadingMode: ShadingMode;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  decayGradientStops: AgeGradientStop[];
  decayLength: number;
  decayLoop: boolean;
}): TonalGradientVisual {
  return {
    backgroundColor: palette.background,
    monoColor: palette.foreground,
    shadingMode,
    ageGradientStops,
    ageLength,
    ageLoop,
    decayAliveColor: palette.foreground,
    decayGradientStops,
    decayLength,
    decayLoop,
  };
}

function createTonalPalette(): TonalPalette {
  return {
    background: TONAL_BACKGROUND_COLOR,
    backgroundLightness: 0,
    foreground: TONAL_FOREGROUND_COLOR,
    foregroundLightness: 100,
    middle: createGray(randomInteger(40, 62)),
    nearBackground: createGray(randomInteger(8, 22)),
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
      color: createGray(
        lerp(
          palette.backgroundLightness,
          palette.foregroundLightness,
          index / (positions.length - 1),
        ),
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
      color: createGray(
        lerp(
          palette.foregroundLightness,
          palette.backgroundLightness,
          index / (positions.length - 1),
        ),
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

function createGray(lightness: number) {
  return hslToHex(0, 0, lightness);
}

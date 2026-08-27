import {
  applyGradientTimingPreset,
  type AgeGradientStop,
  type GradientTimingPresetId,
  type VisualFamilyArchetypeId,
} from '../constants/visualPresets';
import type { TrailOnset } from '../constants/visualLayers';
import { getRefractoryTrailPhase } from '../simulation/cellPhase';
import { getRefractoryStateCount } from '../simulation/rules/ruleStateCount';
import {
  getContrastRatio,
  getRelativeLuminance,
  hslToHex,
  mixHexColors,
  parseHexColor,
} from '../utilities/colorUtils';
import { stopsFromColors } from '../utilities/gradientUtils';
import { clamp } from '../utilities/numberUtils';
import {
  createColorContext,
  type ColorContext,
} from '../utilities/paletteUtils';
import {
  choose,
  pickWeighted,
  randomInteger,
  type WeightedOption,
} from '../utilities/randomUtils';
import { createRandomBackgroundColor } from './ageGradientRandomizer';
import { createRandomLifecycleGradient } from './lifecycleGradientRandomizer';
import { createRandomMonoColor } from './monoColorRandomizer';

export type RandomVisualFamily = {
  backgroundColor: string;
  monoColor: string;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  refractoryGradientStops: AgeGradientStop[];
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

export type RandomVisualFamilyOptions = {
  archetype?: VisualFamilyArchetypeId;
  backgroundColor?: string;
  stateCount: number;
  trailOnset: TrailOnset;
};

export type VisualFamilyRefractoryOptions = {
  ageGradientStops: AgeGradientStop[];
  archetype: VisualFamilyArchetypeId;
  backgroundColor: string;
  monoColor: string;
  paletteMode?: 'color' | 'tonal';
  stateCount: number;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
};

type RefractoryContext = {
  background: ColorContext;
  entryColor: string;
  exitColor: string;
};

const DEFAULT_PREFLIGHT_REFRACTORY_STATES = 5;
const MAX_FAMILY_REFRACTORY_STOPS = 7;
const MIN_VISIBLE_CONTRAST = 3;

const WEIGHTED_VISUAL_FAMILY_ARCHETYPES: Array<
  WeightedOption<VisualFamilyArchetypeId>
> = [
  { value: 'cycle', weight: 0.14 },
  { value: 'rise-fall', weight: 0.16 },
  { value: 'flare-echo', weight: 0.13 },
  { value: 'loop-fade', weight: 0.13 },
  { value: 'burn-in', weight: 0.1 },
  { value: 'divergence', weight: 0.12 },
  { value: 'polarity', weight: 0.1 },
  { value: 'heatmap', weight: 0.07 },
  { value: 'plasma', weight: 0.05 },
];

const REFRACTORY_TIMING_BY_ARCHETYPE: Record<
  VisualFamilyArchetypeId,
  GradientTimingPresetId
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

export function createRandomVisualFamily({
  archetype = pickWeightedVisualFamilyArchetype(),
  backgroundColor = createRandomBackgroundColor(),
  stateCount,
  trailOnset,
}: RandomVisualFamilyOptions): RandomVisualFamily {
  const lifecycle = createRandomLifecycleGradient({
    backgroundColor,
    style: archetype,
  });
  const monoColor = createRandomMonoColor(backgroundColor, [
    ...lifecycle.ageGradientStops,
    ...lifecycle.trailGradientStops,
  ]);
  const refractoryGradientStops = createVisualFamilyRefractoryGradient({
    ageGradientStops: lifecycle.ageGradientStops,
    archetype,
    backgroundColor,
    monoColor,
    stateCount,
    trailGradientStops: lifecycle.trailGradientStops,
    trailLength: lifecycle.trailLength,
    trailLoop: lifecycle.trailLoop,
    trailOnset,
  });

  return {
    backgroundColor,
    monoColor,
    ageGradientStops: lifecycle.ageGradientStops,
    ageLength: lifecycle.ageLength,
    ageLoop: lifecycle.ageLoop,
    refractoryGradientStops,
    trailGradientStops: lifecycle.trailGradientStops,
    trailLength: lifecycle.trailLength,
    trailLoop: lifecycle.trailLoop,
  };
}

export function createVisualFamilyRefractoryGradient({
  ageGradientStops,
  archetype,
  backgroundColor,
  monoColor,
  paletteMode = 'color',
  stateCount,
  trailGradientStops,
  trailLength,
  trailLoop,
  trailOnset,
}: VisualFamilyRefractoryOptions) {
  const background = createColorContext(backgroundColor);
  const refractoryStateCount = getRefractoryStateCount(stateCount);
  const structuralStateCount = refractoryStateCount > 0
    ? refractoryStateCount
    : DEFAULT_PREFLIGHT_REFRACTORY_STATES;
  const stopCount = clamp(
    structuralStateCount,
    2,
    MAX_FAMILY_REFRACTORY_STOPS,
  );
  const ageExitColor = sampleGradient(ageGradientStops, 100);
  const entryColorCandidate = mixHexColors(monoColor, ageExitColor, 0.62);
  const entryColor = paletteMode === 'tonal'
    ? ensureVisibleTonalColor(entryColorCandidate, background)
    : ensureVisibleColor(entryColorCandidate, background);
  // Match the hidden Trails phase at R=1 so the two gradients meet at release.
  const trailProgress = getRefractoryTrailPhase({
    refractoryState: 1,
    stateCount,
    trailLength,
    trailLoop,
    trailOnset,
  });
  const exitColor = sampleGradient(
    trailGradientStops,
    trailProgress * 100,
  );
  const refractoryContext = { background, entryColor, exitColor };
  const anchors = paletteMode === 'tonal'
    ? createTonalRefractoryAnchors(archetype, refractoryContext)
    : createRefractoryAnchors(archetype, refractoryContext);
  const colors = resampleColorPath(anchors, stopCount);

  return applyGradientTimingPreset(
    stopsFromColors(
      colors,
      colors.map((_, index) => Math.round(index / (colors.length - 1) * 100)),
    ),
    REFRACTORY_TIMING_BY_ARCHETYPE[archetype],
  );
}

function createTonalRefractoryAnchors(
  archetype: VisualFamilyArchetypeId,
  context: RefractoryContext,
) {
  const { background, entryColor, exitColor } = context;
  const foreground = getTonalForeground(background);
  const tone = (amount: number) => (
    mixHexColors(background.hex, foreground, amount)
  );

  switch (archetype) {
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
  archetype: VisualFamilyArchetypeId,
  context: RefractoryContext,
) {
  const { background, entryColor, exitColor } = context;
  const entryHue = createColorContext(entryColor).hsl.hue;
  const exitHue = createColorContext(exitColor).hsl.hue;
  const accent = (
    hue: number,
    intensity: 'balanced' | 'bright' = 'bright',
  ) => createAccentColor(background, hue, intensity);

  switch (archetype) {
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

      return [
        entryColor,
        opposite,
        entryColor,
        opposite,
        exitColor,
      ];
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

  return ensureVisibleColor(
    hslToHex(hue + randomInteger(-7, 7), saturation, lightness),
    background,
  );
}

function ensureVisibleColor(color: string, background: ColorContext) {
  if (
    getContrastRatio(
      parseHexColor(color),
      parseHexColor(background.hex),
    ) >= MIN_VISIBLE_CONTRAST
  ) {
    return color;
  }

  const colorContext = createColorContext(color);

  return hslToHex(
    colorContext.hsl.hue,
    Math.max(56, colorContext.hsl.saturation),
    background.isLight ? 12 : 88,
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

function resampleColorPath(colors: string[], count: number) {
  if (count === colors.length) {
    return colors;
  }

  return Array.from({ length: count }, (_, index) => {
    const pathPosition = index / (count - 1) * (colors.length - 1);
    const leftIndex = Math.floor(pathPosition);
    const rightIndex = Math.min(colors.length - 1, leftIndex + 1);

    return mixHexColors(
      colors[leftIndex],
      colors[rightIndex],
      pathPosition - leftIndex,
    );
  });
}

function sampleGradient(stops: AgeGradientStop[], position: number) {
  const sortedStops = stops
    .slice()
    .sort((left, right) => left.position - right.position);
  const firstStop = sortedStops[0];
  const lastStop = sortedStops.at(-1);

  if (!firstStop || !lastStop) {
    return '#ffffff';
  }

  if (position <= firstStop.position) {
    return firstStop.color;
  }

  if (position >= lastStop.position) {
    return lastStop.color;
  }

  const rightIndex = sortedStops.findIndex((stop) => stop.position >= position);
  const rightStop = sortedStops[rightIndex];
  const leftStop = sortedStops[Math.max(0, rightIndex - 1)];
  const span = Math.max(1, rightStop.position - leftStop.position);

  return mixHexColors(
    leftStop.color,
    rightStop.color,
    (position - leftStop.position) / span,
  );
}

function pickWeightedVisualFamilyArchetype() {
  return pickWeighted(WEIGHTED_VISUAL_FAMILY_ARCHETYPES);
}

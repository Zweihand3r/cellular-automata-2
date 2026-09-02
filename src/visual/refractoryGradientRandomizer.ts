import type {
  AgeGradientStop,
  LifecycleGradientStyleId,
  RefractoryGradientStyleId,
} from '../constants/visualPresets';
import {
  getRefractoryStateCount,
} from '../simulation/rules/ruleStateCount';
import {
  getContrastRatio,
  getRelativeLuminance,
  hslToHex,
  mixHexColors,
  parseHexColor,
} from '../utilities/colorUtils';
import {
  stopsFromColors,
} from '../utilities/gradientUtils';
import {
  createColorContext,
  type ColorContext,
} from '../utilities/paletteUtils';
import {
  choose,
  pickWeighted,
  randomInteger,
  rollChance,
  type WeightedOption,
} from '../utilities/randomUtils';
import { createRandomVisualFamilyGradient } from './visualFamilyStrategyGenerator';

export type RandomRefractoryGradient = {
  refractoryAliveColor: string;
  refractoryGradientStops: AgeGradientStop[];
};

export type RandomRefractoryLifecycleGradient =
  RandomRefractoryGradient & {
    ageGradientStops: AgeGradientStop[];
    ageLength: number;
    ageLoop: boolean;
  };

type FlowVariant = 'bands' | 'shift' | 'split' | 'sweep';
type PaletteStrategy =
  | 'analogous'
  | 'complementary'
  | 'triadic'
  | 'wide';
type StainVariant = 'bleed' | 'drift' | 'residue' | 'settle';

const DEFAULT_PREFLIGHT_REFRACTORY_STATES = 4;
const MAX_RANDOM_REFRACTORY_STOPS = 7;
const MIN_CONTRAST_RATIO = 3;
const WEIGHTED_REFRACTORY_STYLES: Array<
  WeightedOption<RefractoryGradientStyleId>
> = [
  { value: 'flow', weight: 0.45 },
  { value: 'echo', weight: 0.3 },
  { value: 'stain', weight: 0.25 },
];
const FLOW_VARIANTS: FlowVariant[] = [
  'bands',
  'shift',
  'split',
  'sweep',
];
const PALETTE_STRATEGIES: PaletteStrategy[] = [
  'analogous',
  'complementary',
  'triadic',
  'wide',
];
const STAIN_VARIANTS: StainVariant[] = [
  'bleed',
  'drift',
  'residue',
  'settle',
];

export function createRandomRefractoryGradient({
  style = pickWeightedRefractoryStyle(),
  backgroundColor,
  stateCount,
}: {
  style?: RefractoryGradientStyleId;
  backgroundColor: string;
  stateCount: number;
}): RandomRefractoryGradient {
  const background = createColorContext(backgroundColor);
  const refractoryStateCount = getRefractoryStateCount(
    stateCount,
  );
  const structuralStateCount = refractoryStateCount > 0
    ? refractoryStateCount
    : DEFAULT_PREFLIGHT_REFRACTORY_STATES;
  const stopCount = getRefractoryStopCount(structuralStateCount);
  const aliveColor = createContrastingColor(
    background,
    background.paletteHue + randomInteger(-18, 18),
    'strong',
  );
  const colors = createRefractorySequence({
    actualStateCount: refractoryStateCount,
    style,
    background,
    aliveColor,
    colorCount: stopCount,
  });

  return {
    refractoryAliveColor: aliveColor,
    refractoryGradientStops: createEvenStops(colors),
  };
}

export function createRandomRefractoryLifecycleGradient({
  style,
  backgroundColor,
}: {
  style?: LifecycleGradientStyleId;
  backgroundColor: string;
}): RandomRefractoryLifecycleGradient {
  // Volume retains its lifecycle-facing API while its visual system is
  // deferred; translate that selection at this compatibility boundary.
  const familyGradient = createRandomVisualFamilyGradient({
    strategy: style,
    backgroundColor,
  });

  return {
    ageGradientStops: familyGradient.ageGradientStops,
    ageLength: familyGradient.ageLength,
    ageLoop: familyGradient.ageLoop,
    refractoryAliveColor: createColorContext(backgroundColor).hex,
    refractoryGradientStops: familyGradient.trailGradientStops,
  };
}

export function createRandomRefractoryGradientStopColors({
  aliveColor,
  backgroundColor,
  stateCount,
  stops,
}: {
  aliveColor: string;
  backgroundColor: string;
  stateCount: number;
  stops: AgeGradientStop[];
}) {
  const background = createColorContext(backgroundColor);
  const refractoryStateCount = getRefractoryStateCount(
    stateCount,
  );
  const colors = createRefractorySequence({
    actualStateCount: refractoryStateCount,
    style: pickWeightedRefractoryStyle(),
    background,
    aliveColor: ensureContrastingColor(aliveColor, background),
    colorCount: stops.length,
  });

  return stops.map((stop, index) => ({
    ...stop,
    color: colors[index] ?? colors[colors.length - 1],
  }));
}

function createRefractorySequence({
  actualStateCount,
  style,
  background,
  aliveColor,
  colorCount,
}: {
  actualStateCount: number;
  style: RefractoryGradientStyleId;
  background: ColorContext;
  aliveColor: string;
  colorCount: number;
}) {
  const safeColorCount = Math.max(2, colorCount);

  if (actualStateCount === 1) {
    const postAliveColor = createTerminalColor(background, aliveColor);

    return Array.from(
      { length: safeColorCount },
      () => postAliveColor,
    );
  }

  const headColor = createHeadColor(background, aliveColor);

  if (actualStateCount === 2) {
    const terminalColor = createTerminalColor(
      background,
      headColor,
    );

    return Array.from({ length: safeColorCount }, (_, index) => (
      createVisibleMix(
        background,
        headColor,
        terminalColor,
        index / (safeColorCount - 1),
      )
    ));
  }

  if (style === 'echo') {
    return createEchoColors(
      background,
      headColor,
      safeColorCount,
    );
  }

  if (style === 'stain') {
    return createStainColors(
      background,
      headColor,
      safeColorCount,
    );
  }

  return createFlowColors(
    background,
    headColor,
    safeColorCount,
  );
}

function createFlowColors(
  background: ColorContext,
  headColor: string,
  colorCount: number,
) {
  const variant = choose(FLOW_VARIANTS);
  const strategy = choose(PALETTE_STRATEGIES);
  const headHue = createColorContext(headColor).hsl.hue;

  if (variant === 'bands') {
    const anchors = createPaletteAnchors(
      background,
      headColor,
      headHue,
      strategy,
      Math.min(3, colorCount),
    );

    return Array.from({ length: colorCount }, (_, index) => (
      anchors[Math.floor(index * anchors.length / colorCount)]
    ));
  }

  if (variant === 'split') {
    const terminal = createPaletteColor(
      background,
      headHue,
      strategy,
      1,
    );
    const splitIndex = randomInteger(
      1,
      Math.max(1, colorCount - 2),
    );

    return Array.from({ length: colorCount }, (_, index) => {
      if (index === 0) {
        return headColor;
      }

      return index <= splitIndex
        ? createNearbyColor(background, headColor, 20)
        : createNearbyColor(background, terminal, 22);
    });
  }

  const direction = choose([-1, 1]);
  const span = variant === 'shift'
    ? randomInteger(42, 96)
    : randomInteger(130, 250);

  return Array.from({ length: colorCount }, (_, index) => {
    if (index === 0) {
      return headColor;
    }

    return createContrastingColor(
      background,
      headHue + direction * span * index / (colorCount - 1),
      variant === 'shift' ? 'balanced' : 'strong',
    );
  });
}

function createEchoColors(
  background: ColorContext,
  headColor: string,
  colorCount: number,
) {
  const strategy = choose(PALETTE_STRATEGIES);
  const headHue = createColorContext(headColor).hsl.hue;
  const anchors = createPaletteAnchors(
    background,
    headColor,
    headHue,
    strategy,
    Math.min(3, colorCount),
  );

  if (colorCount === 3) {
    return [anchors[0], anchors[1], anchors[0]];
  }

  const templates = [
    [0, 1, 0, 2],
    [0, 1, 0, 1],
    [0, 1, 2, 1],
    [0, 1, 2, 0],
  ];
  const template = choose(templates);

  return Array.from({ length: colorCount }, (_, index) => (
    anchors[template[index % template.length] % anchors.length]
  ));
}

function createStainColors(
  background: ColorContext,
  headColor: string,
  colorCount: number,
) {
  const variant = choose(STAIN_VARIANTS);
  const terminal = createTerminalColor(background, headColor);

  return Array.from({ length: colorCount }, (_, index) => {
    if (index === 0) {
      return headColor;
    }

    if (index === colorCount - 1) {
      return terminal;
    }

    const progress = index / (colorCount - 1);

    if (variant === 'bleed') {
      return createVisibleMix(
        background,
        headColor,
        terminal,
        Math.min(1, progress * 1.55),
      );
    }

    if (variant === 'residue') {
      return progress < 0.65
        ? createNearbyColor(background, headColor, 18)
        : createNearbyColor(background, terminal, 12);
    }

    if (variant === 'drift') {
      const headHue = createColorContext(headColor).hsl.hue;
      const terminalHue = createColorContext(terminal).hsl.hue;

      return createContrastingColor(
        background,
        interpolateHue(headHue, terminalHue, progress),
        'balanced',
      );
    }

    return createVisibleMix(
      background,
      headColor,
      terminal,
      progress,
    );
  });
}

function createPaletteAnchors(
  background: ColorContext,
  headColor: string,
  headHue: number,
  strategy: PaletteStrategy,
  count: number,
) {
  return Array.from({ length: count }, (_, index) => (
    index === 0
      ? headColor
      : createPaletteColor(
          background,
          headHue,
          strategy,
          index,
        )
  ));
}

function createPaletteColor(
  background: ColorContext,
  headHue: number,
  strategy: PaletteStrategy,
  index: number,
) {
  const offsets: Record<PaletteStrategy, number[]> = {
    analogous: [0, 34, -38, 68],
    complementary: [0, 180, 148, 212],
    triadic: [0, 120, 240, 60],
    wide: [0, 74, 158, 232],
  };
  const strategyOffsets = offsets[strategy];

  return createContrastingColor(
    background,
    headHue + strategyOffsets[index % strategyOffsets.length],
    'strong',
  );
}

function createHeadColor(
  background: ColorContext,
  aliveColor: string,
) {
  return rollChance(0.6)
    ? aliveColor
    : createNearbyColor(background, aliveColor, 28);
}

function createTerminalColor(
  background: ColorContext,
  fromColor: string,
) {
  const fromHue = createColorContext(fromColor).hsl.hue;
  const hueOffset = choose([72, 112, 148, 180, 216, 248]);

  return createContrastingColor(
    background,
    fromHue + choose([-1, 1]) * hueOffset,
    'strong',
  );
}

function createNearbyColor(
  background: ColorContext,
  color: string,
  maximumHueOffset: number,
) {
  const source = createColorContext(color).hsl;

  return createContrastingColor(
    background,
    source.hue + randomInteger(
      -maximumHueOffset,
      maximumHueOffset,
    ),
    'balanced',
  );
}

function createContrastingColor(
  background: ColorContext,
  hue: number,
  intensity: 'balanced' | 'strong',
) {
  const backgroundRgb = parseHexColor(background.hex);
  const usesDarkForeground = getRelativeLuminance(backgroundRgb) >= 0.2;
  let bestColor = hslToHex(
    hue,
    82,
    usesDarkForeground ? 22 : 78,
  );
  let bestContrast = getContrastRatio(
    parseHexColor(bestColor),
    backgroundRgb,
  );

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const saturation = intensity === 'strong'
      ? randomInteger(72, 100)
      : randomInteger(52, 92);
    const preferredLightness = usesDarkForeground
      ? randomInteger(10, intensity === 'strong' ? 34 : 42)
      : randomInteger(intensity === 'strong' ? 68 : 58, 92);
    const candidate = hslToHex(
      hue + randomInteger(-8, 8),
      saturation,
      preferredLightness,
    );
    const contrast = getContrastRatio(
      parseHexColor(candidate),
      backgroundRgb,
    );

    if (contrast > bestContrast) {
      bestColor = candidate;
      bestContrast = contrast;
    }

    if (contrast >= MIN_CONTRAST_RATIO) {
      return candidate;
    }
  }

  const extremeCandidate = hslToHex(
    hue,
    88,
    usesDarkForeground ? 4 : 96,
  );
  const extremeContrast = getContrastRatio(
    parseHexColor(extremeCandidate),
    backgroundRgb,
  );

  if (extremeContrast > bestContrast) {
    bestColor = extremeCandidate;
  }

  return bestColor;
}

function ensureContrastingColor(
  color: string,
  background: ColorContext,
) {
  const contrast = getContrastRatio(
    parseHexColor(color),
    parseHexColor(background.hex),
  );

  return contrast >= MIN_CONTRAST_RATIO
    ? color
    : createContrastingColor(
        background,
        createColorContext(color).hsl.hue,
        'strong',
      );
}

function createVisibleMix(
  background: ColorContext,
  fromColor: string,
  toColor: string,
  amount: number,
) {
  return ensureContrastingColor(
    mixHexColors(fromColor, toColor, amount),
    background,
  );
}

function getRefractoryStopCount(refractoryStateCount: number) {
  if (refractoryStateCount <= 2) {
    return 2;
  }

  return Math.min(
    refractoryStateCount,
    randomInteger(3, MAX_RANDOM_REFRACTORY_STOPS),
  );
}

function createEvenStops(colors: string[]) {
  const positions = colors.map((_, index) => (
    Math.round(index / (colors.length - 1) * 100)
  ));

  return stopsFromColors(colors, positions);
}

function interpolateHue(from: number, to: number, progress: number) {
  const delta = ((to - from + 540) % 360) - 180;

  return from + delta * progress;
}

function pickWeightedRefractoryStyle() {
  return pickWeighted(WEIGHTED_REFRACTORY_STYLES);
}

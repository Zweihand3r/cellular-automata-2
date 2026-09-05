import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import {
  choose,
  pickWeighted,
  randomInteger,
  rollChance,
  type WeightedOption,
} from '../utilities/randomUtils';
import {
  chooseDirectionalFamilyVariant,
  createDirectionalFamilyGradientStops,
  createDivergenceGradientStops,
} from './directionalGradientGenerator';
import { createGradientStopsWithRandomDistribution } from './gradientDistributionGenerator';
import { PULSING_GRADIENT_TOPOLOGIES } from './pulsingGradientGenerator';
import {
  createDivergenceBranchColors,
  createDivergenceSharedColor,
  createFamilyFlowGradientStops,
  createFamilyPulsingStops,
  createHeatmapRiseColors,
  createPlasmaBaseHue,
  createPlasmaLayerColors,
  createPolarityRiseColors,
  createSubtleVisualFamilyColor,
  createVisualFamilyAccentColor,
  PLASMA_VARIANTS,
} from './visualFamilyColorGenerator';
import { createNearBackgroundColor } from './visualColorGenerator';

export type RandomVisualFamilyGradient = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  strategy: VisualFamilyStrategyId;
};

export type RandomVisualFamilyGradientOptions = {
  strategy?: VisualFamilyStrategyId;
  backgroundColor: string;
};

type VisualFamilyGradientPatch = Omit<
  RandomVisualFamilyGradient,
  'strategy'
>;

const DIVERGENCE_VARIANTS = ['split', 'converge'] as const;

const WEIGHTED_VISUAL_FAMILY_STRATEGIES: Array<
  WeightedOption<VisualFamilyStrategyId>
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

export function createRandomVisualFamilyGradient({
  strategy = pickRandomVisualFamilyStrategy(),
  backgroundColor,
}: RandomVisualFamilyGradientOptions): RandomVisualFamilyGradient {
  const background = createColorContext(backgroundColor);
  const patch = createVisualFamilyGradientPatch(background, strategy);

  return { ...patch, strategy };
}

function createVisualFamilyGradientPatch(
  background: ColorContext,
  strategy: VisualFamilyStrategyId,
): VisualFamilyGradientPatch {
  switch (strategy) {
    case 'burn-in':
      return createBurnInFamily(background);
    case 'cycle':
      return createCycleFamily(background);
    case 'divergence':
      return createDivergenceFamily(background);
    case 'flare-echo':
      return createFlareEchoFamily(background);
    case 'heatmap':
      return createHeatmapFamily(background);
    case 'loop-fade':
      return createLoopFadeFamily(background);
    case 'plasma':
      return createPlasmaFamily(background);
    case 'polarity':
      return createPolarityFamily(background);
    case 'rise-fall':
      return createRiseFallFamily(background);
  }
}

function createCycleFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const ageHue = background.paletteHue + randomInteger(-28, 28);
  const trailHue = ageHue + choose([72, 132, 180, 224]);

  return {
    ageGradientStops: createFamilyPulsingStops(
      background,
      ageHue,
      choose(PULSING_GRADIENT_TOPOLOGIES),
    ),
    ageLength: randomInteger(52, 132),
    ageLoop: true,
    trailGradientStops: createFamilyPulsingStops(
      background,
      trailHue,
      choose(PULSING_GRADIENT_TOPOLOGIES),
    ),
    trailLength: randomInteger(72, 180),
    trailLoop: rollChance(0.38),
  };
}

function createRiseFallFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const hue = background.paletteHue + randomInteger(-30, 30);
  const peakColor = createVisualFamilyAccentColor(
    background,
    hue + 18,
    'bright',
  );

  return {
    ageGradientStops: createGradientStopsWithRandomDistribution(
      [
        createNearBackgroundColor(background),
        createVisualFamilyAccentColor(background, hue - 12, 'mid'),
        peakColor,
      ],
      ['bloom', 'hold-start', 'even'],
    ),
    ageLength: randomInteger(150, 320),
    ageLoop: false,
    trailGradientStops: createGradientStopsWithRandomDistribution(
      [
        peakColor,
        createVisualFamilyAccentColor(
          background,
          hue + choose([48, 84, 126]),
          'mid',
        ),
        createNearBackgroundColor(background),
        background.hex,
      ],
      ['hold-end', 'comet', 'even'],
    ),
    trailLength: randomInteger(180, 380),
    trailLoop: false,
  };
}

function createFlareEchoFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const hue = background.paletteHue + randomInteger(-24, 24);
  const echoHue = hue + choose([92, 146, 188, 236]);

  return {
    ageGradientStops: createGradientStopsWithRandomDistribution(
      [
        createVisualFamilyAccentColor(background, hue, 'bright'),
        createVisualFamilyAccentColor(
          background,
          hue + randomInteger(20, 56),
          'bright',
        ),
        createNearBackgroundColor(background),
        background.hex,
      ],
      ['flash', 'snap', 'hold-end'],
    ),
    ageLength: randomInteger(48, 132),
    ageLoop: false,
    trailGradientStops: createFamilyPulsingStops(
      background,
      echoHue,
      choose(PULSING_GRADIENT_TOPOLOGIES),
    ),
    trailLength: randomInteger(100, 230),
    trailLoop: true,
  };
}

function createLoopFadeFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const hue = background.paletteHue + randomInteger(-36, 36);
  const fadeHue = hue + choose([42, 92, 152, 210]);
  const loopStops = createFamilyFlowGradientStops(
    background,
    hue,
    randomInteger(5, 6),
  );

  return {
    ageGradientStops: loopStops,
    ageLength: randomInteger(88, 220),
    ageLoop: true,
    trailGradientStops: createGradientStopsWithRandomDistribution(
      [
        createVisualFamilyAccentColor(background, fadeHue, 'bright'),
        createVisualFamilyAccentColor(background, fadeHue + 28, 'mid'),
        createNearBackgroundColor(background),
        background.hex,
      ],
      ['flash', 'hold-end', 'even'],
    ),
    trailLength: randomInteger(140, 340),
    trailLoop: false,
  };
}

function createBurnInFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const quietHue = background.paletteHue + randomInteger(-30, 30);
  const burnHue = quietHue + choose([72, 118, 164, 210]);

  return {
    ageGradientStops: createGradientStopsWithRandomDistribution(
      [
        createNearBackgroundColor(background),
        createSubtleVisualFamilyColor(background, quietHue),
        createNearBackgroundColor(background),
      ],
      ['even', 'hold-start', 'comet'],
    ),
    ageLength: randomInteger(140, 320),
    ageLoop: rollChance(0.22),
    trailGradientStops: createGradientStopsWithRandomDistribution(
      [
        background.hex,
        createVisualFamilyAccentColor(background, burnHue, 'mid'),
        createVisualFamilyAccentColor(background, burnHue + 24, 'bright'),
        createVisualFamilyAccentColor(background, burnHue + 48, 'bright'),
      ],
      ['bloom', 'hold-start', 'even'],
    ),
    trailLength: randomInteger(220, 620),
    trailLoop: false,
  };
}

function createDivergenceFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const split = choose(DIVERGENCE_VARIANTS) === 'split';
  const sharedHue = background.paletteHue + randomInteger(-24, 24);
  const branchDistance = randomInteger(80, 100);
  const sharedColor = createDivergenceSharedColor(background, sharedHue);
  const ageColors = createDivergenceBranchColors(
    background,
    sharedColor,
    sharedHue,
    sharedHue - branchDistance,
  );
  const trailColors = createDivergenceBranchColors(
    background,
    sharedColor,
    sharedHue,
    sharedHue + branchDistance,
  );
  return {
    ageGradientStops: createDivergenceGradientStops(ageColors, split),
    ageLength: randomInteger(130, 280),
    ageLoop: false,
    trailGradientStops: createDivergenceGradientStops(trailColors, split),
    trailLength: randomInteger(220, 520),
    trailLoop: false,
  };
}

function createPolarityFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const liveHue = background.paletteHue + randomInteger(-24, 24);

  return createDirectionalFamily(
    createPolarityRiseColors(background, liveHue, 'age'),
    createPolarityRiseColors(
      background,
      liveHue + choose([150, 180, 210]),
      'trails',
    ),
    randomInteger(160, 320),
  );
}

function createHeatmapFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  return createDirectionalFamily(
    createHeatmapRiseColors(background, 'age'),
    createHeatmapRiseColors(background, 'trails'),
    randomInteger(160, 320),
  );
}

function createDirectionalFamily(
  ageRiseColors: string[],
  trailRiseColors: string[],
  length: number,
): VisualFamilyGradientPatch {
  const stops = createDirectionalFamilyGradientStops(
    ageRiseColors,
    trailRiseColors,
    chooseDirectionalFamilyVariant(),
  );

  return {
    ageGradientStops: stops.age,
    ageLength: length,
    ageLoop: false,
    trailGradientStops: stops.trails,
    trailLength: length,
    trailLoop: false,
  };
}

function createPlasmaFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const hue = createPlasmaBaseHue(background);
  const loop = choose(PLASMA_VARIANTS) === 'swim-loop';
  const ageColors = createPlasmaLayerColors(
    background,
    hue,
    'age',
    loop,
  );
  const trailColors = createPlasmaLayerColors(
    background,
    hue,
    'trails',
    loop,
  );

  return {
    ageGradientStops: createGradientStopsWithRandomDistribution(
      ageColors,
      ['comet', 'pulse', 'even'],
    ),
    ageLength: randomInteger(96, 220),
    ageLoop: loop,
    trailGradientStops: createGradientStopsWithRandomDistribution(
      trailColors,
      ['pulse', 'comet', 'even'],
    ),
    trailLength: randomInteger(120, 300),
    trailLoop: loop,
  };
}

export function pickRandomVisualFamilyStrategy() {
  return pickWeighted(WEIGHTED_VISUAL_FAMILY_STRATEGIES);
}

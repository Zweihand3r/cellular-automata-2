import {
  type AgeGradientStop,
  type GradientDistributionPresetId,
  type VisualFamilyStrategyId,
} from '../constants/visualPresets';
import {
  getContrastRatio,
  hslToHex,
  parseHexColor,
} from '../utilities/colorUtils';
import { clamp } from '../utilities/numberUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import { choose, pickWeighted, randomInteger, rollChance, type WeightedOption } from '../utilities/randomUtils';
import { createGradientStopsWithRandomDistribution } from './gradientDistributionGenerator';
import {
  createPulsingGradientStops,
  PULSING_GRADIENT_TOPOLOGIES,
  type PulsingGradientTopology,
} from './pulsingGradientGenerator';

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

const DIRECTIONAL_FAMILY_VARIANTS = [
  'dual-rise',
  'dual-fall',
  'rise-fall',
  'fall-rise',
] as const;
const DIVERGENCE_VARIANTS = ['split', 'converge'] as const;
const PLASMA_VARIANTS = ['swim-loop', 'free-drift'] as const;
const PLASMA_BASE_HUE_OFFSETS = [
  54,
  78,
  108,
  138,
  168,
  192,
  222,
  252,
  282,
  306,
] as const;

type DirectionalFamilyVariant =
  (typeof DIRECTIONAL_FAMILY_VARIANTS)[number];
type DivergenceVariant = (typeof DIVERGENCE_VARIANTS)[number];
type PlasmaEnergy = 'anchor' | 'peak';
type PlasmaVariant = (typeof PLASMA_VARIANTS)[number];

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
  strategy = pickWeightedVisualFamilyStrategy(),
  backgroundColor,
}: RandomVisualFamilyGradientOptions): RandomVisualFamilyGradient {
  const background = createColorContext(backgroundColor);

  return createVisualFamilyGradientResult(
    strategy,
    createVisualFamilyGradientPatch(background, strategy),
  );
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

function createCycleFamily(background: ColorContext): VisualFamilyGradientPatch {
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
  const peakColor = createAccentColor(background, hue + 18, 'bright');
  const ageColors = [
    createNearBackgroundColor(background),
    createAccentColor(background, hue - 12, 'mid'),
    peakColor,
  ];
  const trailColors = [
    peakColor,
    createAccentColor(background, hue + choose([48, 84, 126]), 'mid'),
    createNearBackgroundColor(background),
    background.hex,
  ];

  return {
    ageGradientStops: createGradientStopsWithRandomDistribution(
      ageColors,
      ['bloom', 'hold-start', 'even'],
    ),
    ageLength: randomInteger(150, 320),
    ageLoop: false,
    trailGradientStops: createGradientStopsWithRandomDistribution(
      trailColors,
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
  const flareColor = createAccentColor(background, hue, 'bright');

  return {
    ageGradientStops: createGradientStopsWithRandomDistribution(
      [
        flareColor,
        createAccentColor(background, hue + randomInteger(20, 56), 'bright'),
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
  const loopColors = createFlowColors(background, hue, randomInteger(5, 6));
  const fadeHue = hue + choose([42, 92, 152, 210]);

  return {
    ageGradientStops: createGradientStopsWithRandomDistribution(
      loopColors,
      ['pulse', 'comet', 'even'],
    ),
    ageLength: randomInteger(88, 220),
    ageLoop: true,
    trailGradientStops: createGradientStopsWithRandomDistribution(
      [
        createAccentColor(background, fadeHue, 'bright'),
        createAccentColor(background, fadeHue + 28, 'mid'),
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
        createSubtleColor(background, quietHue),
        createNearBackgroundColor(background),
      ],
      ['even', 'hold-start', 'comet'],
    ),
    ageLength: randomInteger(140, 320),
    ageLoop: rollChance(0.22),
    trailGradientStops: createGradientStopsWithRandomDistribution(
      [
        background.hex,
        createAccentColor(background, burnHue, 'mid'),
        createAccentColor(background, burnHue + 24, 'bright'),
        createAccentColor(background, burnHue + 48, 'bright'),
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
  const variant: DivergenceVariant = choose(DIVERGENCE_VARIANTS);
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
  const split = variant === 'split';

  return {
    ageGradientStops: createGradientStopsWithRandomDistribution(
      orientColorPath(ageColors, split),
      split
        ? ['bloom', 'even', 'hold-start']
        : ['comet', 'even', 'hold-end'],
    ),
    ageLength: randomInteger(130, 280),
    ageLoop: false,
    trailGradientStops: createGradientStopsWithRandomDistribution(
      orientColorPath(trailColors, split),
      split
        ? ['bloom', 'even', 'hold-start']
        : ['comet', 'even', 'hold-end'],
    ),
    trailLength: randomInteger(220, 520),
    trailLoop: false,
  };
}

function createPolarityFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const liveHue = background.paletteHue + randomInteger(-24, 24);
  const trailHue = liveHue + choose([150, 180, 210]);

  return createDirectionalFamily(
    createPolarityRiseColors(background, liveHue, 'age'),
    createPolarityRiseColors(background, trailHue, 'trails'),
  );
}

function createHeatmapFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  return createDirectionalFamily(
    createHeatmapRiseColors(background, 'age'),
    createHeatmapRiseColors(background, 'trails'),
  );
}

function createDirectionalFamily(
  ageRiseColors: string[],
  trailRiseColors: string[],
): VisualFamilyGradientPatch {
  const length = randomInteger(160, 320);
  const variant = chooseDirectionalFamilyVariant();
  const paths = resolveDirectionalFamilyPaths(
    ageRiseColors,
    trailRiseColors,
    variant,
  );

  return {
    ageGradientStops: createGradientStopsWithRandomDistribution(
      paths.age,
      getDirectionalDistributionOptions(variant, 'age'),
    ),
    ageLength: length,
    ageLoop: false,
    trailGradientStops: createGradientStopsWithRandomDistribution(
      paths.trails,
      getDirectionalDistributionOptions(variant, 'trails'),
    ),
    trailLength: length,
    trailLoop: false,
  };
}

function createPlasmaFamily(
  background: ColorContext,
): VisualFamilyGradientPatch {
  const variant: PlasmaVariant = choose(PLASMA_VARIANTS);
  const hue = createPlasmaBaseHue(background);
  const loop = variant === 'swim-loop';
  const ageColors = createPlasmaColors(
    background,
    hue,
    loop
      ? [0, 62, 142, 232, 314]
      : choose([
          [0, 76, 168, 252, 326],
          [0, 132, 224, 62, 298],
          [0, 206, 114, 286, 54],
        ]),
    loop,
  );
  const trailColors = createPlasmaColors(
    background,
    hue,
    loop
      ? [190, 260, 334, 76, 142]
      : choose([
          [190, 286, 28, 118, 242],
          [214, 42, 310, 126, 262],
          [176, 320, 88, 270, 34],
        ]),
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

function createDivergenceSharedColor(
  background: ColorContext,
  hue: number,
) {
  return hslToHex(
    hue,
    randomInteger(38, 62),
    background.isLight
      ? randomInteger(24, 38)
      : randomInteger(62, 78),
  );
}

function createDivergenceBranchColors(
  background: ColorContext,
  sharedColor: string,
  sharedHue: number,
  branchHue: number,
) {
  const hueDistance = branchHue - sharedHue;

  return [
    sharedColor,
    createAccentColor(background, sharedHue + hueDistance * 0.38, 'mid'),
    createAccentColor(background, sharedHue + hueDistance * 0.72, 'bright'),
    createAccentColor(background, branchHue, 'bright'),
  ];
}

function createPolarityRiseColors(
  background: ColorContext,
  hue: number,
  layer: 'age' | 'trails',
) {
  const saturations = layer === 'age'
    ? [58, 72, 88, 96]
    : [54, 68, 84, 94];
  const lightness = layer === 'age'
    ? background.isLight ? [26, 34, 42, 50] : [16, 34, 52, 68]
    : background.isLight ? [22, 30, 42, 52] : [14, 30, 50, 68];

  return [0, 8, 18, 28].map((offset, index) => (
    hslToHex(hue + offset, saturations[index], lightness[index])
  ));
}

function createHeatmapRiseColors(
  background: ColorContext,
  layer: 'age' | 'trails',
) {
  if (layer === 'age') {
    return [
      hslToHex(
        choose([randomInteger(350, 359), randomInteger(0, 10)]),
        88,
        background.isLight ? 28 : 18,
      ),
      hslToHex(
        randomInteger(0, 16),
        96,
        background.isLight ? 34 : 36,
      ),
      hslToHex(
        randomInteger(12, 26),
        100,
        background.isLight ? 42 : 52,
      ),
      hslToHex(
        randomInteger(18, 34),
        100,
        background.isLight ? 48 : 66,
      ),
    ];
  }

  return [
    hslToHex(
      randomInteger(218, 244),
      66,
      background.isLight ? 20 : 12,
    ),
    hslToHex(
      randomInteger(218, 236),
      78,
      background.isLight ? 30 : 30,
    ),
    hslToHex(
      randomInteger(204, 222),
      92,
      background.isLight ? 42 : 52,
    ),
    hslToHex(
      randomInteger(186, 204),
      96,
      background.isLight ? 52 : 68,
    ),
  ];
}

function createPlasmaColors(
  background: ColorContext,
  hue: number,
  offsets: readonly number[],
  closeLoop: boolean,
) {
  const peakParity = randomInteger(0, 1);
  const colors = offsets.map((offset, index) => createPlasmaColor(
    background,
    hue + offset + randomInteger(-8, 8),
    index % 2 === peakParity ? 'peak' : 'anchor',
  ));

  return closeLoop ? [...colors, colors[0]] : colors;
}

function createPlasmaBaseHue(background: ColorContext) {
  const referenceHue = background.hsl.saturation < 12
    ? background.paletteHue
    : background.hsl.hue;

  return referenceHue + choose(PLASMA_BASE_HUE_OFFSETS);
}

function createPlasmaColor(
  background: ColorContext,
  hue: number,
  energy: PlasmaEnergy,
) {
  const saturation = randomInteger(96, 100);
  const lightnessRange = background.isLight
    ? energy === 'peak' ? [52, 64] : [38, 48]
    : energy === 'peak' ? [76, 88] : [60, 72];
  const targetContrast = background.isLight
    ? energy === 'peak' ? 1.8 : 2.4
    : energy === 'peak' ? 5 : 3.6;
  const adjustmentDirection = background.isLight ? -1 : 1;
  const backgroundRgb = parseHexColor(background.hex);
  let lightness = randomInteger(lightnessRange[0], lightnessRange[1]);
  let color = hslToHex(hue, saturation, lightness);

  for (let adjustment = 0; adjustment < 8; adjustment += 1) {
    if (
      getContrastRatio(
        parseHexColor(color),
        backgroundRgb,
      ) >= targetContrast
    ) {
      break;
    }

    const nextLightness = clamp(
      lightness + adjustmentDirection * 4,
      28,
      92,
    );

    if (nextLightness === lightness) {
      break;
    }

    lightness = nextLightness;
    color = hslToHex(hue, saturation, lightness);
  }

  return color;
}

function chooseDirectionalFamilyVariant(): DirectionalFamilyVariant {
  return choose(DIRECTIONAL_FAMILY_VARIANTS);
}

function resolveDirectionalFamilyPaths(
  ageRiseColors: string[],
  trailRiseColors: string[],
  variant: DirectionalFamilyVariant,
) {
  return {
    age: orientColorPath(
      ageRiseColors,
      isDirectionalPathForward(variant, 'age'),
    ),
    trails: orientColorPath(
      trailRiseColors,
      isDirectionalPathForward(variant, 'trails'),
    ),
  };
}

function getDirectionalDistributionOptions(
  variant: DirectionalFamilyVariant,
  layer: 'age' | 'trails',
): readonly GradientDistributionPresetId[] {
  return isDirectionalPathForward(variant, layer)
    ? ['bloom', 'hold-start', 'even']
    : ['comet', 'hold-end', 'even'];
}

function isDirectionalPathForward(
  variant: DirectionalFamilyVariant,
  layer: 'age' | 'trails',
) {
  return layer === 'age'
    ? variant === 'dual-rise' || variant === 'rise-fall'
    : variant === 'dual-rise' || variant === 'fall-rise';
}

function orientColorPath(colors: string[], forward: boolean) {
  return forward ? colors : [...colors].reverse();
}

function createVisualFamilyGradientResult(
  strategy: VisualFamilyStrategyId,
  patch: VisualFamilyGradientPatch,
): RandomVisualFamilyGradient {
  return {
    ...patch,
    strategy,
  };
}

function createFamilyPulsingStops(
  background: ColorContext,
  hue: number,
  topology: PulsingGradientTopology,
) {
  return createPulsingGradientStops({
    backgroundColor: background.hex,
    createAccentColor: (index) => {
      const isMutedAccent = index > 0 && index % 3 === 2;
      const hueOffset = index === 0
        ? 0
        : isMutedAccent
          ? choose([72, 144, 180, 226])
          : choose([34, 68, 126]);

      return createAccentColor(
        background,
        hue + hueOffset,
        isMutedAccent ? 'mid' : 'bright',
      );
    },
    topology,
  });
}

function createFlowColors(
  background: ColorContext,
  hue: number,
  colorCount: number,
) {
  return Array.from({ length: colorCount }, (_, index) => {
    if (index === 0 || index === colorCount - 1) {
      return createNearBackgroundColor(background);
    }

    return createAccentColor(
      background,
      hue + choose([0, 42, 86, 136, 190, 242]) + randomInteger(-10, 10),
      index % 2 === 0 ? 'bright' : 'mid',
    );
  });
}

function createAccentColor(
  background: ColorContext,
  hue: number,
  intensity: 'bright' | 'mid',
) {
  const saturation =
    intensity === 'bright' ? randomInteger(76, 100) : randomInteger(42, 84);
  const lightness =
    intensity === 'bright'
      ? background.isLight
        ? randomInteger(18, 44)
        : randomInteger(62, 94)
      : background.isLight
        ? randomInteger(28, 58)
        : randomInteger(30, 68);

  return hslToHex(hue, saturation, lightness);
}

function createSubtleColor(background: ColorContext, hue: number) {
  return hslToHex(
    hue,
    randomInteger(18, 42),
    background.isLight ? randomInteger(42, 58) : randomInteger(38, 58),
  );
}

function createNearBackgroundColor(background: ColorContext) {
  const lightnessOffset = background.isLight ? -10 : 10;
  const saturation = clamp(background.hsl.saturation + randomInteger(-8, 12), 0, 100);

  return hslToHex(
    background.hsl.hue + randomInteger(-10, 10),
    saturation,
    clamp(background.hsl.lightness + lightnessOffset, 0, 100),
  );
}

function pickWeightedVisualFamilyStrategy() {
  return pickWeighted(WEIGHTED_VISUAL_FAMILY_STRATEGIES);
}

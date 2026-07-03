import {
  applyGradientTimingPreset,
  type AgeGradientStop,
  type GradientTimingPresetId,
  type LifecycleGradientArchetypeId,
} from '../constants/visualPresets';
import { hslToHex } from '../utilities/colorUtils';
import { createJitteredPositions, stopsFromColors } from '../utilities/gradientUtils';
import { clamp } from '../utilities/numberUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import { choose, pickWeighted, randomInteger, rollChance, type WeightedOption } from '../utilities/randomUtils';

export type RandomLifecycleGradient = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  decayAliveColor: string;
  decayGradientStops: AgeGradientStop[];
  decayLength: number;
  decayLoop: boolean;
};

export type RandomLifecycleGradientOptions = {
  archetype?: LifecycleGradientArchetypeId;
  backgroundColor: string;
};

type LifecyclePatch = Omit<RandomLifecycleGradient, 'decayAliveColor'>;

const WEIGHTED_LIFECYCLE_ARCHETYPES: Array<WeightedOption<LifecycleGradientArchetypeId>> = [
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

export function createRandomLifecycleGradient({
  archetype = pickWeightedLifecycleArchetype(),
  backgroundColor,
}: RandomLifecycleGradientOptions): RandomLifecycleGradient {
  const background = createColorContext(backgroundColor);

  switch (archetype) {
    case 'burn-in':
      return createLifecycleResult(background, createBurnInLifecycle(background));
    case 'cycle':
      return createLifecycleResult(background, createCycleLifecycle(background));
    case 'divergence':
      return createLifecycleResult(background, createDivergenceLifecycle(background));
    case 'flare-echo':
      return createLifecycleResult(background, createFlareEchoLifecycle(background));
    case 'heatmap':
      return createLifecycleResult(background, createHeatmapLifecycle(background));
    case 'loop-fade':
      return createLifecycleResult(background, createLoopFadeLifecycle(background));
    case 'plasma':
      return createLifecycleResult(background, createPlasmaLifecycle(background));
    case 'polarity':
      return createLifecycleResult(background, createPolarityLifecycle(background));
    case 'rise-fall':
      return createLifecycleResult(background, createRiseFallLifecycle(background));
  }
}

function createCycleLifecycle(background: ColorContext): LifecyclePatch {
  const ageHue = background.paletteHue + randomInteger(-28, 28);
  const decayHue = ageHue + choose([72, 132, 180, 224]);

  return {
    ageGradientStops: applyTiming(
      createBandedStops(background, ageHue, choose(['banded', 'hybrid'])),
      choose(['pulse', 'snap', 'even']),
    ),
    ageLength: randomInteger(52, 132),
    ageLoop: true,
    decayGradientStops: applyTiming(
      createBandedStops(background, decayHue, choose(['banded', 'sweep', 'hybrid'])),
      choose(['pulse', 'comet', 'even']),
    ),
    decayLength: randomInteger(72, 180),
    decayLoop: rollChance(0.38),
  };
}

function createRiseFallLifecycle(background: ColorContext): LifecyclePatch {
  const hue = background.paletteHue + randomInteger(-30, 30);
  const peakColor = createAccentColor(background, hue + 18, 'bright');
  const ageStops = stopsFromColors(
    [
      createNearBackgroundColor(background),
      createAccentColor(background, hue - 12, 'mid'),
      peakColor,
    ],
    [0, randomInteger(34, 54), 100],
  );
  const decayStops = stopsFromColors(
    [
      peakColor,
      createAccentColor(background, hue + choose([48, 84, 126]), 'mid'),
      createNearBackgroundColor(background),
      background.hex,
    ],
    [0, randomInteger(22, 38), randomInteger(66, 84), 100],
  );

  return {
    ageGradientStops: applyTiming(ageStops, choose(['bloom', 'hold-start', 'even'])),
    ageLength: randomInteger(150, 320),
    ageLoop: false,
    decayGradientStops: applyTiming(decayStops, choose(['hold-end', 'comet', 'even'])),
    decayLength: randomInteger(180, 380),
    decayLoop: false,
  };
}

function createFlareEchoLifecycle(background: ColorContext): LifecyclePatch {
  const hue = background.paletteHue + randomInteger(-24, 24);
  const echoHue = hue + choose([92, 146, 188, 236]);
  const flareColor = createAccentColor(background, hue, 'bright');

  return {
    ageGradientStops: applyTiming(
      stopsFromColors(
        [
          flareColor,
          createAccentColor(background, hue + randomInteger(20, 56), 'bright'),
          createNearBackgroundColor(background),
          background.hex,
        ],
        [0, randomInteger(12, 24), randomInteger(48, 70), 100],
      ),
      choose(['flash', 'snap', 'hold-end']),
    ),
    ageLength: randomInteger(48, 132),
    ageLoop: false,
    decayGradientStops: applyTiming(
      createBandedStops(background, echoHue, choose(['sweep', 'hybrid'])),
      choose(['pulse', 'comet', 'snap']),
    ),
    decayLength: randomInteger(100, 230),
    decayLoop: rollChance(0.16),
  };
}

function createLoopFadeLifecycle(background: ColorContext): LifecyclePatch {
  const hue = background.paletteHue + randomInteger(-36, 36);
  const loopStops = createFlowStops(background, hue, randomInteger(5, 6));
  const fadeHue = hue + choose([42, 92, 152, 210]);

  return {
    ageGradientStops: applyTiming(loopStops, choose(['pulse', 'comet', 'even'])),
    ageLength: randomInteger(88, 220),
    ageLoop: true,
    decayGradientStops: applyTiming(
      stopsFromColors(
        [
          createAccentColor(background, fadeHue, 'bright'),
          createAccentColor(background, fadeHue + 28, 'mid'),
          createNearBackgroundColor(background),
          background.hex,
        ],
        [0, randomInteger(24, 42), randomInteger(68, 86), 100],
      ),
      choose(['flash', 'hold-end', 'even']),
    ),
    decayLength: randomInteger(140, 340),
    decayLoop: false,
  };
}

function createBurnInLifecycle(background: ColorContext): LifecyclePatch {
  const quietHue = background.paletteHue + randomInteger(-30, 30);
  const burnHue = quietHue + choose([72, 118, 164, 210]);

  return {
    ageGradientStops: applyTiming(
      stopsFromColors(
        [
          createNearBackgroundColor(background),
          createSubtleColor(background, quietHue),
          createNearBackgroundColor(background),
        ],
        [0, randomInteger(38, 62), 100],
      ),
      choose(['even', 'hold-start', 'comet']),
    ),
    ageLength: randomInteger(140, 320),
    ageLoop: rollChance(0.22),
    decayGradientStops: applyTiming(
      stopsFromColors(
        [
          background.hex,
          createAccentColor(background, burnHue, 'mid'),
          createAccentColor(background, burnHue + 24, 'bright'),
          createAccentColor(background, burnHue + 48, 'bright'),
        ],
        [0, randomInteger(28, 44), randomInteger(60, 78), 100],
      ),
      choose(['bloom', 'hold-start', 'even']),
    ),
    decayLength: randomInteger(220, 620),
    decayLoop: false,
  };
}

function createDivergenceLifecycle(background: ColorContext): LifecyclePatch {
  const ageHue = background.paletteHue + randomInteger(-32, 32);
  const decayHue = ageHue + choose([92, 138, 186, 246]);

  return {
    ageGradientStops: applyTiming(
      stopsFromColors(
        [
          createNearBackgroundColor(background),
          createAccentColor(background, ageHue, 'mid'),
          createAccentColor(background, ageHue + 32, 'bright'),
          createAccentColor(background, ageHue + 74, 'bright'),
        ],
        [0, randomInteger(24, 40), randomInteger(62, 78), 100],
      ),
      choose(['bloom', 'even', 'hold-start']),
    ),
    ageLength: randomInteger(130, 280),
    ageLoop: false,
    decayGradientStops: applyTiming(
      stopsFromColors(
        [
          createNearBackgroundColor(background),
          createAccentColor(background, decayHue, 'mid'),
          createAccentColor(background, decayHue - 36, 'bright'),
          createAccentColor(background, decayHue - 82, 'mid'),
          background.hex,
        ],
        [0, randomInteger(18, 32), randomInteger(44, 58), randomInteger(72, 88), 100],
      ),
      choose(['comet', 'even', 'hold-end']),
    ),
    decayLength: randomInteger(220, 520),
    decayLoop: false,
  };
}

function createPolarityLifecycle(background: ColorContext): LifecyclePatch {
  const length = randomInteger(160, 320);
  const positions = [0, 28, 64, 100];
  const liveHue = background.paletteHue + randomInteger(-24, 24);
  const decayHue = liveHue + choose([150, 180, 210]);

  return {
    ageGradientStops: stopsFromColors(
      [
        hslToHex(liveHue, 58, background.isLight ? 26 : 16),
        hslToHex(liveHue + 8, 72, background.isLight ? 34 : 34),
        hslToHex(liveHue + 18, 88, background.isLight ? 42 : 52),
        hslToHex(liveHue + 28, 96, background.isLight ? 50 : 68),
      ],
      positions,
    ),
    ageLength: length,
    ageLoop: false,
    decayGradientStops: stopsFromColors(
      [
        hslToHex(decayHue, 54, background.isLight ? 22 : 14),
        hslToHex(decayHue + 8, 68, background.isLight ? 30 : 30),
        hslToHex(decayHue + 18, 84, background.isLight ? 42 : 50),
        hslToHex(decayHue + 28, 94, background.isLight ? 52 : 68),
      ],
      positions,
    ),
    decayLength: length,
    decayLoop: false,
  };
}

function createHeatmapLifecycle(background: ColorContext): LifecyclePatch {
  const length = randomInteger(160, 320);
  const positions = [0, 28, 64, 100];

  return {
    ageGradientStops: stopsFromColors(
      [
        hslToHex(choose([randomInteger(350, 359), randomInteger(0, 10)]), 88, background.isLight ? 28 : 18),
        hslToHex(randomInteger(0, 16), 96, background.isLight ? 34 : 36),
        hslToHex(randomInteger(12, 26), 100, background.isLight ? 42 : 52),
        hslToHex(randomInteger(18, 34), 100, background.isLight ? 48 : 66),
      ],
      positions,
    ),
    ageLength: length,
    ageLoop: false,
    decayGradientStops: stopsFromColors(
      [
        hslToHex(randomInteger(218, 244), 66, background.isLight ? 20 : 12),
        hslToHex(randomInteger(218, 236), 78, background.isLight ? 30 : 30),
        hslToHex(randomInteger(204, 222), 92, background.isLight ? 42 : 52),
        hslToHex(randomInteger(186, 204), 96, background.isLight ? 52 : 68),
      ],
      positions,
    ),
    decayLength: length,
    decayLoop: false,
  };
}

function createPlasmaLifecycle(background: ColorContext): LifecyclePatch {
  const hue = background.paletteHue + randomInteger(-24, 24);

  return {
    ageGradientStops: applyTiming(
      stopsFromColors(
        [
          hslToHex(hue, 92, background.isLight ? 28 : 48),
          hslToHex(hue + 62, 100, background.isLight ? 36 : 62),
          hslToHex(hue + 142, 96, background.isLight ? 42 : 66),
          hslToHex(hue + 232, 94, background.isLight ? 36 : 58),
          hslToHex(hue + 314, 98, background.isLight ? 44 : 72),
        ],
        [0, 22, 48, 74, 100],
      ),
      choose(['comet', 'pulse', 'even'] as GradientTimingPresetId[]),
    ),
    ageLength: randomInteger(96, 220),
    ageLoop: true,
    decayGradientStops: applyTiming(
      stopsFromColors(
        [
          hslToHex(hue + 190, 96, background.isLight ? 36 : 54),
          hslToHex(hue + 260, 100, background.isLight ? 40 : 62),
          hslToHex(hue + 334, 90, background.isLight ? 34 : 52),
          hslToHex(hue + 76, 92, background.isLight ? 30 : 46),
          createNearBackgroundColor(background),
        ],
        [0, 20, 46, 72, 100],
      ),
      choose(['pulse', 'comet', 'even']),
    ),
    decayLength: randomInteger(120, 300),
    decayLoop: rollChance(0.32),
  };
}

function createLifecycleResult(
  background: ColorContext,
  patch: LifecyclePatch,
): RandomLifecycleGradient {
  return {
    ...patch,
    decayAliveColor: background.hex,
  };
}

function createBandedStops(
  background: ColorContext,
  hue: number,
  template: 'banded' | 'sweep' | 'hybrid',
) {
  const accentOne = createAccentColor(background, hue, 'bright');
  const accentTwo = createAccentColor(background, hue + choose([34, 68, 126]), 'bright');
  const accentThree = createAccentColor(background, hue + choose([72, 144, 180, 226]), 'mid');

  if (template === 'banded') {
    return stopsFromColors(
      [
        background.hex,
        accentOne,
        background.hex,
        accentTwo,
        background.hex,
        accentThree,
        background.hex,
      ],
      [
        0,
        randomInteger(12, 20),
        randomInteger(28, 36),
        randomInteger(48, 60),
        randomInteger(68, 78),
        randomInteger(82, 92),
        100,
      ],
    );
  }

  if (template === 'sweep') {
    return stopsFromColors(
      [background.hex, accentOne, accentTwo, accentThree, background.hex],
      [0, randomInteger(18, 28), randomInteger(42, 54), randomInteger(68, 82), 100],
    );
  }

  return stopsFromColors(
    [background.hex, accentOne, accentTwo, background.hex, accentThree, background.hex],
    [
      0,
      randomInteger(14, 24),
      randomInteger(34, 48),
      randomInteger(56, 66),
      randomInteger(76, 88),
      100,
    ],
  );
}

function createFlowStops(background: ColorContext, hue: number, stopCount: number) {
  const positions = createJitteredPositions(stopCount, 7);

  return positions.map((position, index) => {
    if (index === 0 || index === positions.length - 1) {
      return { color: createNearBackgroundColor(background), position };
    }

    return {
      color: createAccentColor(
        background,
        hue + choose([0, 42, 86, 136, 190, 242]) + randomInteger(-10, 10),
        index % 2 === 0 ? 'bright' : 'mid',
      ),
      position,
    };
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

function applyTiming(stops: AgeGradientStop[], timingPreset: GradientTimingPresetId) {
  return applyGradientTimingPreset(stops, timingPreset);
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

function pickWeightedLifecycleArchetype() {
  return pickWeighted(WEIGHTED_LIFECYCLE_ARCHETYPES);
}

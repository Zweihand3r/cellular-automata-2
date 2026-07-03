import {
  applyGradientTimingPreset,
  type AgeGradientStop,
  type GradientTimingPresetId,
  type LifecycleGradientArchetypeId,
} from '../constants/visualPresets';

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

type WeightedArchetype = {
  id: LifecycleGradientArchetypeId;
  weight: number;
};

type HslColor = {
  hue: number;
  saturation: number;
  lightness: number;
};

type ColorContext = {
  hex: string;
  hsl: HslColor;
  isLight: boolean;
  paletteHue: number;
};

type LifecyclePatch = Omit<RandomLifecycleGradient, 'decayAliveColor'>;

const WEIGHTED_LIFECYCLE_ARCHETYPES: WeightedArchetype[] = [
  { id: 'cycle', weight: 0.14 },
  { id: 'rise-fall', weight: 0.16 },
  { id: 'flare-echo', weight: 0.13 },
  { id: 'loop-fade', weight: 0.13 },
  { id: 'burn-in', weight: 0.1 },
  { id: 'divergence', weight: 0.12 },
  { id: 'polarity', weight: 0.1 },
  { id: 'heatmap', weight: 0.07 },
  { id: 'plasma', weight: 0.05 },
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
    decayLoop: Math.random() < 0.38,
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
    decayLoop: Math.random() < 0.16,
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
    ageLoop: Math.random() < 0.22,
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
    decayLoop: Math.random() < 0.32,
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

function stopsFromColors(colors: string[], positions: number[]): AgeGradientStop[] {
  return colors.map((color, index) => ({
    color,
    position: positions[index] ?? 100,
  }));
}

function createJitteredPositions(count: number, jitter: number) {
  return Array.from({ length: count }, (_, index) => {
    if (index === 0) {
      return 0;
    }

    if (index === count - 1) {
      return 100;
    }

    const basePosition = (100 / (count - 1)) * index;
    return Math.round(basePosition + randomInteger(-jitter, jitter));
  });
}

function createColorContext(hexColor: string): ColorContext {
  const rgb = parseHexColor(hexColor);
  const hsl = rgbToHsl(rgb);

  return {
    hex: rgbToHex(rgb),
    hsl,
    isLight: getRelativeLuminance(rgb) > 0.52,
    paletteHue: pickBasePaletteHue(hsl),
  };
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

function pickBasePaletteHue(background: HslColor) {
  if (background.saturation < 12) {
    return choose([
      randomInteger(0, 35),
      randomInteger(36, 70),
      randomInteger(285, 335),
      randomInteger(170, 225),
      randomInteger(225, 275),
    ]);
  }

  return background.hue + choose([-150, -105, -60, 45, 90, 135, 180]);
}

function pickWeightedLifecycleArchetype() {
  const roll = Math.random();
  let cursor = 0;

  for (const archetype of WEIGHTED_LIFECYCLE_ARCHETYPES) {
    cursor += archetype.weight;

    if (roll <= cursor) {
      return archetype.id;
    }
  }

  return WEIGHTED_LIFECYCLE_ARCHETYPES[WEIGHTED_LIFECYCLE_ARCHETYPES.length - 1].id;
}

function parseHexColor(hexColor: string) {
  const fallback = { red: 0, green: 0, blue: 0 };
  const normalized = hexColor.trim().replace('#', '');
  const fullHex =
    normalized.length === 3
      ? normalized
          .split('')
          .map((digit) => `${digit}${digit}`)
          .join('')
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(fullHex)) {
    return fallback;
  }

  const value = Number.parseInt(fullHex, 16);

  return {
    red: (value >> 16) & 255,
    green: (value >> 8) & 255,
    blue: value & 255,
  };
}

function rgbToHsl({ red, green, blue }: { red: number; green: number; blue: number }): HslColor {
  const normalizedRed = red / 255;
  const normalizedGreen = green / 255;
  const normalizedBlue = blue / 255;
  const max = Math.max(normalizedRed, normalizedGreen, normalizedBlue);
  const min = Math.min(normalizedRed, normalizedGreen, normalizedBlue);
  const lightness = (max + min) / 2;
  const delta = max - min;

  if (delta === 0) {
    return { hue: 0, saturation: 0, lightness: lightness * 100 };
  }

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue: number;

  if (max === normalizedRed) {
    hue = 60 * (((normalizedGreen - normalizedBlue) / delta) % 6);
  } else if (max === normalizedGreen) {
    hue = 60 * ((normalizedBlue - normalizedRed) / delta + 2);
  } else {
    hue = 60 * ((normalizedRed - normalizedGreen) / delta + 4);
  }

  return {
    hue: ((hue % 360) + 360) % 360,
    saturation: saturation * 100,
    lightness: lightness * 100,
  };
}

function getRelativeLuminance({ red, green, blue }: { red: number; green: number; blue: number }) {
  const [linearRed, linearGreen, linearBlue] = [red, green, blue].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * linearRed + 0.7152 * linearGreen + 0.0722 * linearBlue;
}

function rgbToHex({ red, green, blue }: { red: number; green: number; blue: number }) {
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function hslToHex(hue: number, saturation: number, lightness: number) {
  const normalizedHue = ((hue % 360) + 360) % 360;
  const safeSaturation = clamp(saturation, 0, 100) / 100;
  const safeLightness = clamp(lightness, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * safeLightness - 1)) * safeSaturation;
  const huePrime = normalizedHue / 60;
  const secondary = chroma * (1 - Math.abs((huePrime % 2) - 1));
  const match = safeLightness - chroma / 2;
  const [red, green, blue] = getRgbPrime(huePrime, chroma, secondary).map((channel) =>
    Math.round((channel + match) * 255),
  );

  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function getRgbPrime(huePrime: number, chroma: number, secondary: number) {
  if (huePrime < 1) {
    return [chroma, secondary, 0];
  }

  if (huePrime < 2) {
    return [secondary, chroma, 0];
  }

  if (huePrime < 3) {
    return [0, chroma, secondary];
  }

  if (huePrime < 4) {
    return [0, secondary, chroma];
  }

  if (huePrime < 5) {
    return [secondary, 0, chroma];
  }

  return [chroma, 0, secondary];
}

function toHex(value: number) {
  return clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0');
}

function randomInteger(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choose<T>(options: readonly T[]) {
  return options[randomInteger(0, options.length - 1)];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

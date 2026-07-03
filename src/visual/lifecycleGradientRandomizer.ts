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

const WEIGHTED_LIFECYCLE_ARCHETYPES: WeightedArchetype[] = [
  { id: 'ignition', weight: 0.16 },
  { id: 'veil', weight: 0.13 },
  { id: 'bloom', weight: 0.14 },
  { id: 'signal', weight: 0.13 },
  { id: 'residue', weight: 0.12 },
  { id: 'plasma', weight: 0.11 },
  { id: 'polarity', weight: 0.12 },
  { id: 'heatmap', weight: 0.09 },
];

export function createRandomLifecycleGradient({
  archetype = pickWeightedLifecycleArchetype(),
  backgroundColor,
}: RandomLifecycleGradientOptions): RandomLifecycleGradient {
  const background = createColorContext(backgroundColor);

  switch (archetype) {
    case 'bloom':
      return createBloomLifecycle(background);
    case 'heatmap':
      return createHeatmapLifecycle(background);
    case 'ignition':
      return createIgnitionLifecycle(background);
    case 'polarity':
      return createPolarityLifecycle(background);
    case 'plasma':
      return createPlasmaLifecycle(background);
    case 'residue':
      return createResidueLifecycle(background);
    case 'signal':
      return createSignalLifecycle(background);
    case 'veil':
      return createVeilLifecycle(background);
  }
}

function createHeatmapLifecycle(background: ColorContext): RandomLifecycleGradient {
  const length = randomInteger(160, 320);
  const positions = [0, 28, 64, 100];
  const ageStops = stopsFromColors([
    hslToHex(choose([randomInteger(350, 359), randomInteger(0, 10)]), 88, background.isLight ? 28 : 18),
    hslToHex(randomInteger(0, 16), 96, background.isLight ? 34 : 36),
    hslToHex(randomInteger(12, 26), 100, background.isLight ? 42 : 52),
    hslToHex(randomInteger(18, 34), 100, background.isLight ? 48 : 66),
  ], positions);
  const decayStops = stopsFromColors([
    hslToHex(randomInteger(218, 244), 66, background.isLight ? 20 : 12),
    hslToHex(randomInteger(218, 236), 78, background.isLight ? 30 : 30),
    hslToHex(randomInteger(204, 222), 92, background.isLight ? 42 : 52),
    hslToHex(randomInteger(186, 204), 96, background.isLight ? 52 : 68),
  ], positions);

  return {
    ageGradientStops: ageStops,
    ageLength: length,
    ageLoop: false,
    decayAliveColor: background.hex,
    decayGradientStops: decayStops,
    decayLength: length,
    decayLoop: false,
  };
}

function createPolarityLifecycle(background: ColorContext): RandomLifecycleGradient {
  const length = randomInteger(160, 320);
  const positions = [0, 28, 64, 100];
  const liveHue = background.paletteHue + randomInteger(-24, 24);
  const decayHue = liveHue + choose([150, 180, 210]);
  const ageStops = stopsFromColors([
    hslToHex(liveHue, 58, background.isLight ? 26 : 16),
    hslToHex(liveHue + 8, 72, background.isLight ? 34 : 34),
    hslToHex(liveHue + 18, 88, background.isLight ? 42 : 52),
    hslToHex(liveHue + 28, 96, background.isLight ? 50 : 68),
  ], positions);
  const decayStops = stopsFromColors([
    hslToHex(decayHue, 54, background.isLight ? 22 : 14),
    hslToHex(decayHue + 8, 68, background.isLight ? 30 : 30),
    hslToHex(decayHue + 18, 84, background.isLight ? 42 : 50),
    hslToHex(decayHue + 28, 94, background.isLight ? 52 : 68),
  ], positions);

  return {
    ageGradientStops: ageStops,
    ageLength: length,
    ageLoop: false,
    decayAliveColor: background.hex,
    decayGradientStops: decayStops,
    decayLength: length,
    decayLoop: false,
  };
}

function createIgnitionLifecycle(background: ColorContext): RandomLifecycleGradient {
  const hue = background.paletteHue + randomInteger(-24, 24);
  const residueHue = hue + choose([-96, -54, 42, 78, 132]);
  const ageStops = applyGradientTimingPreset(
    stopsFromColors([
      createNearBackgroundColor(background),
      hslToHex(hue - 18, 72, background.isLight ? 30 : 40),
      hslToHex(hue, 92, background.isLight ? 42 : 62),
      hslToHex(hue + 18, 100, background.isLight ? 54 : 78),
    ], [0, 24, 58, 100]),
    choose(['bloom', 'hold-start', 'even']),
  );
  const decayStops = applyGradientTimingPreset(
    stopsFromColors([
      ageStops[ageStops.length - 1].color,
      hslToHex(residueHue, 72, background.isLight ? 36 : 44),
      hslToHex(residueHue + randomInteger(-20, 20), 44, background.isLight ? 26 : 24),
      createNearBackgroundColor(background),
    ], [0, 30, 68, 100]),
    choose(['flash', 'comet', 'hold-end']),
  );

  return {
    ageGradientStops: ageStops,
    ageLength: randomInteger(90, 180),
    ageLoop: false,
    decayAliveColor: background.hex,
    decayGradientStops: decayStops,
    decayLength: randomInteger(180, 360),
    decayLoop: false,
  };
}

function createVeilLifecycle(background: ColorContext): RandomLifecycleGradient {
  const baseHue = background.paletteHue + randomInteger(-36, 36);
  const echoHue = baseHue + choose([-72, -34, 46, 92]);
  const ageStops = applyGradientTimingPreset(
    stopsFromColors([
      createNearBackgroundColor(background),
      hslToHex(baseHue, 34, background.isLight ? 44 : 54),
      hslToHex(baseHue + 16, 48, background.isLight ? 54 : 68),
      hslToHex(baseHue + 28, 30, background.isLight ? 66 : 84),
    ], [0, 22, 62, 100]),
    choose(['bloom', 'even', 'hold-start']),
  );
  const decayStops = applyGradientTimingPreset(
    stopsFromColors([
      hslToHex(echoHue, 34, background.isLight ? 38 : 48),
      hslToHex(echoHue + 20, 46, background.isLight ? 34 : 40),
      hslToHex(echoHue + 42, 38, background.isLight ? 28 : 30),
      createNearBackgroundColor(background),
    ], [0, 24, 68, 100]),
    choose(['comet', 'even', 'hold-end']),
  );

  return {
    ageGradientStops: ageStops,
    ageLength: randomInteger(140, 260),
    ageLoop: false,
    decayAliveColor: background.hex,
    decayGradientStops: decayStops,
    decayLength: randomInteger(260, 520),
    decayLoop: false,
  };
}

function createBloomLifecycle(background: ColorContext): RandomLifecycleGradient {
  const hue = background.paletteHue + randomInteger(-32, 32);
  const wiltHue = hue + choose([42, 74, 118, 156]);
  const ageStops = applyGradientTimingPreset(
    stopsFromColors([
      createNearBackgroundColor(background),
      hslToHex(hue - 26, 64, background.isLight ? 34 : 36),
      hslToHex(hue, 86, background.isLight ? 42 : 58),
      hslToHex(hue + 34, 78, background.isLight ? 48 : 70),
    ], [0, 30, 66, 100]),
    choose(['bloom', 'even', 'hold-start']),
  );
  const decayStops = applyGradientTimingPreset(
    stopsFromColors([
      hslToHex(wiltHue, 42, background.isLight ? 42 : 44),
      hslToHex(wiltHue + 28, 36, background.isLight ? 36 : 34),
      hslToHex(wiltHue + 58, 30, background.isLight ? 30 : 26),
      createNearBackgroundColor(background),
    ], [0, 34, 72, 100]),
    choose(['bloom', 'comet', 'hold-end']),
  );

  return {
    ageGradientStops: ageStops,
    ageLength: randomInteger(180, 360),
    ageLoop: false,
    decayAliveColor: background.hex,
    decayGradientStops: decayStops,
    decayLength: randomInteger(160, 340),
    decayLoop: false,
  };
}

function createSignalLifecycle(background: ColorContext): RandomLifecycleGradient {
  const hue = background.paletteHue + randomInteger(-28, 28);
  const ageStops = applyGradientTimingPreset(
    stopsFromColors([
      createNearBackgroundColor(background),
      hslToHex(hue, 96, background.isLight ? 36 : 48),
      hslToHex(hue + 34, 100, background.isLight ? 48 : 70),
      hslToHex(hue - 28, 82, background.isLight ? 58 : 82),
    ], [0, 18, 54, 100]),
    choose(['pulse', 'snap', 'flash']),
  );
  const decayStops = applyGradientTimingPreset(
    stopsFromColors([
      hslToHex(hue + 118, 88, background.isLight ? 34 : 44),
      hslToHex(hue + 168, 96, background.isLight ? 40 : 58),
      hslToHex(hue + 76, 90, background.isLight ? 34 : 42),
      createNearBackgroundColor(background),
    ], [0, 22, 58, 100]),
    choose(['pulse', 'snap', 'comet']),
  );

  return {
    ageGradientStops: ageStops,
    ageLength: randomInteger(56, 132),
    ageLoop: true,
    decayAliveColor: background.hex,
    decayGradientStops: decayStops,
    decayLength: randomInteger(90, 210),
    decayLoop: Math.random() < 0.16,
  };
}

function createResidueLifecycle(background: ColorContext): RandomLifecycleGradient {
  const hue = background.paletteHue + randomInteger(-30, 30);
  const stainHue = hue + choose([-120, -64, 52, 116, 170]);
  const ageStops = applyGradientTimingPreset(
    stopsFromColors([
      createNearBackgroundColor(background),
      hslToHex(hue, 18, background.isLight ? 42 : 48),
      hslToHex(hue + 12, 24, background.isLight ? 52 : 68),
      hslToHex(hue + 24, 30, background.isLight ? 60 : 82),
    ], [0, 32, 70, 100]),
    choose(['even', 'hold-start', 'bloom']),
  );
  const decayStops = applyGradientTimingPreset(
    stopsFromColors([
      hslToHex(stainHue, 44, background.isLight ? 40 : 44),
      hslToHex(stainHue + 20, 50, background.isLight ? 32 : 34),
      hslToHex(stainHue + 44, 24, background.isLight ? 24 : 24),
      createNearBackgroundColor(background),
    ], [0, 36, 78, 100]),
    choose(['hold-end', 'comet', 'even']),
  );

  return {
    ageGradientStops: ageStops,
    ageLength: randomInteger(260, 560),
    ageLoop: false,
    decayAliveColor: background.hex,
    decayGradientStops: decayStops,
    decayLength: randomInteger(520, 1200),
    decayLoop: false,
  };
}

function createPlasmaLifecycle(background: ColorContext): RandomLifecycleGradient {
  const hue = background.paletteHue + randomInteger(-24, 24);
  const ageStops = applyGradientTimingPreset(
    stopsFromColors([
      hslToHex(hue, 92, background.isLight ? 28 : 48),
      hslToHex(hue + 62, 100, background.isLight ? 36 : 62),
      hslToHex(hue + 142, 96, background.isLight ? 42 : 66),
      hslToHex(hue + 232, 94, background.isLight ? 36 : 58),
      hslToHex(hue + 314, 98, background.isLight ? 44 : 72),
    ], [0, 22, 48, 74, 100]),
    choose(['comet', 'pulse', 'even'] as GradientTimingPresetId[]),
  );
  const decayStops = applyGradientTimingPreset(
    stopsFromColors([
      hslToHex(hue + 190, 96, background.isLight ? 36 : 54),
      hslToHex(hue + 260, 100, background.isLight ? 40 : 62),
      hslToHex(hue + 334, 90, background.isLight ? 34 : 52),
      hslToHex(hue + 76, 92, background.isLight ? 30 : 46),
      createNearBackgroundColor(background),
    ], [0, 20, 46, 72, 100]),
    choose(['pulse', 'comet', 'even']),
  );

  return {
    ageGradientStops: ageStops,
    ageLength: randomInteger(96, 220),
    ageLoop: true,
    decayAliveColor: background.hex,
    decayGradientStops: decayStops,
    decayLength: randomInteger(120, 300),
    decayLoop: Math.random() < 0.32,
  };
}

function stopsFromColors(colors: string[], positions: number[]): AgeGradientStop[] {
  return colors.map((color, index) => ({
    color,
    position: positions[index] ?? 100,
  }));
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

function choose<T>(options: T[]) {
  return options[randomInteger(0, options.length - 1)];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

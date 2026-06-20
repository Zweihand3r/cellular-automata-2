import {
  MAX_AGE_GRADIENT_STOPS,
  applyGradientTimingPreset,
  type AgeGradientArchetypeId,
  type AgeGradientStop,
  type GradientTimingPresetId,
} from '../constants/visualPresets';

export type RandomAgeGradient = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
};

export type RandomAgeGradientOptions = {
  archetype?: AgeGradientArchetypeId;
  backgroundColor: string;
};

export type RandomAgeGradientStopColorsOptions = {
  backgroundColor: string;
  stops: AgeGradientStop[];
};

type WeightedArchetype = {
  id: AgeGradientArchetypeId;
  weight: number;
};

type WeightedTimingPreset = {
  id: GradientTimingPresetId;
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

const WEIGHTED_ARCHETYPES: WeightedArchetype[] = [
  { id: 'pulse', weight: 0.35 },
  { id: 'flow', weight: 0.25 },
  { id: 'rise', weight: 0.2 },
  { id: 'flare', weight: 0.2 },
];

const PULSE_TEMPLATES: Array<'banded' | 'sweep' | 'hybrid'> = [
  'banded',
  'sweep',
  'hybrid',
];

export function createRandomAgeGradient({
  archetype = pickWeightedArchetype(),
  backgroundColor,
}: RandomAgeGradientOptions): RandomAgeGradient {
  const background = createColorContext(backgroundColor);

  switch (archetype) {
    case 'pulse':
      return createPulseGradient(background);
    case 'flow':
      return createFlowGradient(background);
    case 'rise':
      return createRiseGradient(background);
    case 'flare':
      return createFlareGradient(background);
  }
}

export function createRandomBackgroundColor() {
  const hue = choose([
    randomInteger(0, 34),
    randomInteger(35, 58),
    randomInteger(170, 220),
    randomInteger(221, 268),
    randomInteger(285, 334),
  ]);
  const saturation = randomInteger(42, 88);
  const lightness = choose([randomInteger(2, 12), randomInteger(88, 96)]);

  return hslToHex(hue, saturation, lightness);
}

export function createRandomAgeGradientStopColors({
  backgroundColor,
  stops,
}: RandomAgeGradientStopColorsOptions) {
  const background = createColorContext(backgroundColor);
  const edgeStopsMatchBackground = stops.length > 2 && Math.random() > 0.45;

  return stops.map((stop, index) => {
    const isEdgeStop = index === 0 || index === stops.length - 1;
    const color =
      isEdgeStop && edgeStopsMatchBackground
        ? createNearBackgroundColor(background)
        : createAccentColor(background, index, index % 2 === 0 ? 'high' : 'medium');

    return {
      ...stop,
      color,
    };
  });
}

function createPulseGradient(background: ColorContext): RandomAgeGradient {
  const template = choose(PULSE_TEMPLATES);
  const anchors = createPulseTemplateStops(template, background);

  return {
    ageGradientStops: applyRandomTimingPreset(normalizeStops(anchors), 'pulse'),
    ageLength: randomInteger(48, 140),
    ageLoop: true,
  };
}

function createPulseTemplateStops(
  template: 'banded' | 'sweep' | 'hybrid',
  background: ColorContext,
): AgeGradientStop[] {
  const accentOne = createAccentColor(background, 0);
  const accentTwo = createAccentColor(background, 1);
  const accentThree = createAccentColor(background, 2);

  if (template === 'banded') {
    return [
      { color: background.hex, position: 0 },
      { color: accentOne, position: randomInteger(12, 20) },
      { color: background.hex, position: randomInteger(28, 36) },
      { color: accentTwo, position: randomInteger(48, 60) },
      { color: background.hex, position: randomInteger(68, 78) },
      { color: accentThree, position: randomInteger(82, 92) },
      { color: background.hex, position: 100 },
    ];
  }

  if (template === 'sweep') {
    return [
      { color: background.hex, position: 0 },
      { color: accentOne, position: randomInteger(18, 28) },
      { color: accentTwo, position: randomInteger(42, 54) },
      { color: accentThree, position: randomInteger(68, 82) },
      { color: background.hex, position: 100 },
    ];
  }

  return [
    { color: background.hex, position: 0 },
    { color: accentOne, position: randomInteger(14, 24) },
    { color: accentTwo, position: randomInteger(34, 48) },
    { color: background.hex, position: randomInteger(56, 66) },
    { color: accentThree, position: randomInteger(76, 88) },
    { color: background.hex, position: 100 },
  ];
}

function createFlowGradient(background: ColorContext): RandomAgeGradient {
  const stopCount = randomInteger(4, 6);
  const positions = createJitteredPositions(stopCount, 7);
  const baseColor = createNearBackgroundColor(background);

  const stops = positions.map((position, index) => {
    if (index === 0 || index === positions.length - 1) {
      return { color: baseColor, position };
    }

    return {
      color: createAccentColor(background, index, 'medium'),
      position,
    };
  });

  return {
    ageGradientStops: applyRandomTimingPreset(normalizeStops(stops), 'flow'),
    ageLength: randomInteger(120, 240),
    ageLoop: true,
  };
}

function createRiseGradient(background: ColorContext): RandomAgeGradient {
  const stopCount = randomInteger(4, 6);
  const positions = createJitteredPositions(stopCount, 6);
  const targetHue = pickPaletteHue(background, 0);
  const startColor = createNearBackgroundColor(background);

  const stops = positions.map((position, index) => {
    if (index === 0) {
      return { color: startColor, position };
    }

    const progress = index / (positions.length - 1);

    return {
      color: hslToHex(
        lerp(background.paletteHue, targetHue, progress),
        lerp(Math.max(background.hsl.saturation, 42), randomInteger(78, 100), progress),
        lerp(
          background.isLight ? randomInteger(44, 56) : randomInteger(18, 30),
          background.isLight ? randomInteger(18, 38) : randomInteger(72, 94),
          progress,
        ),
      ),
      position,
    };
  });

  return {
    ageGradientStops: applyRandomTimingPreset(normalizeStops(stops), 'rise'),
    ageLength: randomInteger(160, 255),
    ageLoop: false,
  };
}

function createFlareGradient(background: ColorContext): RandomAgeGradient {
  const stopCount = randomInteger(3, 5);
  const positions = createJitteredPositions(stopCount, 8);
  const startHue = pickPaletteHue(background, 0);

  const stops = positions.map((position, index) => {
    if (index === positions.length - 1) {
      return { color: background.hex, position };
    }

    const progress = index / (positions.length - 1);

    return {
      color: hslToHex(
        lerp(startHue, background.hsl.hue, progress),
        lerp(randomInteger(72, 100), background.hsl.saturation, progress),
        lerp(background.isLight ? randomInteger(18, 38) : randomInteger(76, 94), background.hsl.lightness, progress),
      ),
      position,
    };
  });

  return {
    ageGradientStops: applyRandomTimingPreset(normalizeStops(stops), 'flare'),
    ageLength: randomInteger(100, 255),
    ageLoop: false,
  };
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

function createAccentColor(
  background: ColorContext,
  index: number,
  intensity: 'high' | 'medium' = 'high',
) {
  const saturation = intensity === 'high' ? randomInteger(78, 100) : randomInteger(62, 92);
  const lightness = background.isLight
    ? randomInteger(18, intensity === 'high' ? 44 : 52)
    : randomInteger(intensity === 'high' ? 56 : 38, intensity === 'high' ? 78 : 68);

  return hslToHex(pickPaletteHue(background, index), saturation, lightness);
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

function pickPaletteHue(background: ColorContext, index: number) {
  const hueOffsets = choose([
    [0, 32, 68],
    [0, 72, 144],
    [0, 120, 240],
    [0, 180, 36],
    [0, -42, 54],
  ]);

  return background.paletteHue + hueOffsets[index % hueOffsets.length] + randomInteger(-14, 14);
}

function pickWeightedArchetype() {
  const roll = Math.random();
  let cursor = 0;

  for (const archetype of WEIGHTED_ARCHETYPES) {
    cursor += archetype.weight;

    if (roll <= cursor) {
      return archetype.id;
    }
  }

  return WEIGHTED_ARCHETYPES[WEIGHTED_ARCHETYPES.length - 1].id;
}

function applyRandomTimingPreset(
  stops: AgeGradientStop[],
  archetype: AgeGradientArchetypeId,
) {
  return applyGradientTimingPreset(stops, pickTimingPreset(archetype));
}

function pickTimingPreset(archetype: AgeGradientArchetypeId) {
  const timingsByArchetype: Record<AgeGradientArchetypeId, WeightedTimingPreset[]> = {
    pulse: [
      { id: 'pulse', weight: 0.34 },
      { id: 'snap', weight: 0.26 },
      { id: 'flash', weight: 0.22 },
      { id: 'even', weight: 0.18 },
    ],
    flow: [
      { id: 'even', weight: 0.28 },
      { id: 'bloom', weight: 0.26 },
      { id: 'comet', weight: 0.24 },
      { id: 'pulse', weight: 0.22 },
    ],
    rise: [
      { id: 'bloom', weight: 0.42 },
      { id: 'hold-start', weight: 0.28 },
      { id: 'even', weight: 0.18 },
      { id: 'comet', weight: 0.12 },
    ],
    flare: [
      { id: 'flash', weight: 0.34 },
      { id: 'hold-end', weight: 0.28 },
      { id: 'even', weight: 0.22 },
      { id: 'comet', weight: 0.16 },
    ],
  };

  return pickWeightedTimingPreset(timingsByArchetype[archetype]);
}

function pickWeightedTimingPreset(presets: WeightedTimingPreset[]) {
  const roll = Math.random();
  let cursor = 0;

  for (const preset of presets) {
    cursor += preset.weight;

    if (roll <= cursor) {
      return preset.id;
    }
  }

  return presets[presets.length - 1].id;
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

function normalizeStops(stops: AgeGradientStop[]) {
  const sortedStops = stops
    .slice(0, MAX_AGE_GRADIENT_STOPS)
    .sort((left, right) => left.position - right.position);

  return sortedStops.map((stop, index) => {
    if (index === 0) {
      return { ...stop, position: 0 };
    }

    if (index === sortedStops.length - 1) {
      return { ...stop, position: 100 };
    }

    const minPosition = index;
    const maxPosition = 100 - (sortedStops.length - 1 - index);

    return {
      ...stop,
      position: clamp(Math.round(stop.position), minPosition, maxPosition),
    };
  });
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
  return Math.floor(randomFloat(min, max + 1));
}

function randomFloat(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function choose<T>(options: T[]) {
  return options[randomInteger(0, options.length - 1)];
}

function lerp(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

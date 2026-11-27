import { RANDOMIZER_CONFIG, type RandomizerInstrumentId } from '../constants/randomizerConfig';
import {
  MAX_AGE_GRADIENT_STOPS,
  type AgeGradientStop,
  type GradientEdge,
  type LayerGradientStyleId,
  type LayerGradientVariantId,
} from '../constants/visualPresets';
import { hslToHex, parseHexColor, rgbToHsl } from '../utilities/colorUtils';
import {
  areGradientStopsEqual,
  createCrispGradientStops,
} from '../utilities/gradientUtils';
import { lerp } from '../utilities/numberUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import {
  choose,
  pickWeightedKey,
  randomInteger,
  rollChance,
  type Weights,
} from '../utilities/randomUtils';
import {
  createFlowColorPath,
  createFlowGradientStopsFromColors,
} from './flowGradientGenerator';
import {
  createRandomColorOrder,
  sortColorsByBackgroundContrast,
} from './gradientColorReuse';
import {
  createSpreadWindowStops,
  createTrainStops,
  placeColorsInWindow,
} from './layerGradientShapes';
import { createNearBackgroundColor } from './visualColorGenerator';
import {
  createVisualFamilyAccentColor,
  rollPaletteMood,
  type VisualFamilyLayer,
} from './visualFamilyColorGenerator';
import { PALETTE_SIZE } from './visualRecipePalette';

// The Age and Trails styles. Each style rolls one of its two variants and a
// soft or crisp edge, then lays ordered colors out along the phase. Shuffles
// pick the colors here: the layer's locked palette, or up to four drawn for
// the style, which become the layer's swatches. Recipes hand in
// their own.
export type LayerGradientRoll = {
  style: LayerGradientStyleId;
  variant: LayerGradientVariantId;
  edge: GradientEdge;
  gradientStops: AgeGradientStop[];
};

export type LayerGradientRolls = Record<VisualFamilyLayer, LayerGradientRoll | null>;

export type RandomLayerGradient = LayerGradientRoll & {
  length: number;
  loop: boolean;
};

// A shuffle's gradient and the colors it was built from: the locked
// palette's, or the swatches it drew.
export type ShuffledLayerGradient = RandomLayerGradient & {
  swatches: readonly string[];
  // The colors drawn took the pastel mood; spares follow it.
  pastel: boolean;
};

export type RandomLayerGradientOptions = {
  instrumentId: RandomizerInstrumentId;
  layer: VisualFamilyLayer;
  style?: LayerGradientStyleId;
  backgroundColor: string;
  sourceColors?: readonly string[];
};

export type LengthRange = readonly [number, number];

// How a recipe uses a style. Colors arrive in phase order: the whole path
// for Rise, Fade, Ring, and Shift (Ring's rest color at both ends), and the
// accent colors for Pulse, Streak (head first), and Flow.
export type LayerGradientSpec = {
  [Style in LayerGradientStyleId]: {
    style: Style;
    // Omitted: the style's own variant weights.
    variants?: Partial<Record<LayerGradientVariantId<Style>, number>>;
    // Chance of a crisp edge; omitted: soft.
    crisp?: number;
    // Omitted: the style's own length range.
    length?: LengthRange;
    // Chance the layer loops; omitted: the style's own (Pulse, Streak, and
    // Flow loop).
    loop?: number;
  };
}[LayerGradientStyleId];

type Intensity = 'bright' | 'mid';

type StyleContext = {
  background: ColorContext;
  crisp: boolean;
  layer: VisualFamilyLayer;
};

type StyleColors = {
  // In the order the style's layout expects.
  colors: string[];
  swatches: readonly string[];
};

const VARIANT_WEIGHTS: {
  [Style in LayerGradientStyleId]: Weights<LayerGradientVariantId<Style>>;
} = {
  rise: { early: 0.5, late: 0.5 },
  fade: { flash: 0.5, linger: 0.5 },
  ring: { near: 0.5, far: 0.5 },
  shift: { 'two-tone': 0.5, path: 0.5 },
  pulse: { sweep: 0.4, bands: 0.6 },
  streak: { single: 0.7, train: 0.3 },
  flow: { close: 0.6, wide: 0.4 },
};
const CRISP_EDGE_CHANCE = 0.25;
const LOOPING_STYLES: ReadonlySet<LayerGradientStyleId> = new Set([
  'pulse',
  'streak',
  'flow',
]);
// Reference-grid lengths; 2D callers apply the grid scale.
const LENGTH_RANGES: Record<Exclude<LayerGradientStyleId, 'streak'>, LengthRange> = {
  rise: [150, 280],
  fade: [100, 255],
  ring: [140, 320],
  shift: [130, 320],
  pulse: [60, 180],
  flow: [120, 240],
};
// Long streak lengths keep about one streak in view; medium ones show a few.
const STREAK_LENGTH_RANGES: readonly LengthRange[] = [[240, 600], [120, 239]];
const STREAK_LONG_CHANCE = 0.6;
// Ease above 1 bunches stops toward a window's start.
const WINDOW_EASES = [0.75, 1, 1.35] as const;
const COMET_EASE = 1.7;
const COMET_CHANCE = 0.5;
// A soft flow adds a midpoint between neighbouring colors farther apart than
// this in hue.
const FLOW_MIDPOINT_HUE_STEP = 60;

export function createRandomLayerGradient({
  instrumentId,
  layer,
  style = pickWeightedKey(getStyleWeights(instrumentId, layer)),
  backgroundColor,
  sourceColors,
}: RandomLayerGradientOptions): ShuffledLayerGradient {
  // One mood (vivid or, now and then, pastel) for the colors drawn.
  const background = rollPaletteMood(createColorContext(backgroundColor));
  const context: StyleContext = {
    background,
    crisp: rollChance(CRISP_EDGE_CHANCE),
    layer,
  };
  const variant = pickVariant(style);
  const { colors, swatches } = pickStyleColors(
    style,
    variant,
    context,
    sourceColors && sourceColors.length > 0 ? sourceColors : undefined,
  );

  return {
    ...finishLayerGradient(
      style,
      variant,
      layoutStyleColors(style, variant, colors, context),
      context.crisp,
      rollStyleLength(style),
      LOOPING_STYLES.has(style),
    ),
    swatches,
    pastel: !sourceColors?.length && Boolean(background.pastel),
  };
}

export function createLayerGradientFromColors(
  spec: LayerGradientSpec,
  colors: readonly string[],
  { backgroundColor, layer }: {
    backgroundColor: string;
    layer: VisualFamilyLayer;
  },
): RandomLayerGradient {
  const context: StyleContext = {
    background: createColorContext(backgroundColor),
    crisp: rollChance(spec.crisp ?? 0),
    layer,
  };
  const variant = pickVariant(spec.style, spec.variants);

  return finishLayerGradient(
    spec.style,
    variant,
    layoutStyleColors(spec.style, variant, colors, context),
    context.crisp,
    spec.length ? randomInteger(...spec.length) : rollStyleLength(spec.style),
    spec.loop === undefined
      ? LOOPING_STYLES.has(spec.style)
      : rollChance(spec.loop),
  );
}

function finishLayerGradient(
  style: LayerGradientStyleId,
  variant: LayerGradientVariantId,
  stops: AgeGradientStop[],
  crisp: boolean,
  length: number,
  loop: boolean,
): RandomLayerGradient {
  const crispStops = crisp ? createCrispGradientStops(stops) : undefined;
  // Crisp edges need two stops per color run; layouts size themselves for
  // that, and a gradient that would still overflow stays soft. So does one
  // with a single color run, which a crisp edge leaves unchanged.
  const edge: GradientEdge = crispStops
    && crispStops.length <= MAX_AGE_GRADIENT_STOPS
    && !areGradientStopsEqual(crispStops, stops)
    ? 'crisp'
    : 'soft';

  return {
    style,
    variant,
    edge,
    gradientStops: edge === 'crisp' && crispStops ? crispStops : stops,
    length,
    loop,
  };
}

function getStyleWeights(
  instrumentId: RandomizerInstrumentId,
  layer: VisualFamilyLayer,
) {
  const { ageArchetypeWeights, trailsArchetypeWeights } =
    RANDOMIZER_CONFIG[instrumentId].visual;

  return layer === 'age' ? ageArchetypeWeights : trailsArchetypeWeights;
}

function pickVariant(
  style: LayerGradientStyleId,
  weights?: Partial<Record<LayerGradientVariantId, number>>,
): LayerGradientVariantId {
  return pickWeightedKey(
    (weights ?? VARIANT_WEIGHTS[style]) as Weights<LayerGradientVariantId>,
  );
}

function rollStyleLength(style: LayerGradientStyleId) {
  return style === 'streak'
    ? randomInteger(
        ...STREAK_LENGTH_RANGES[rollChance(STREAK_LONG_CHANCE) ? 0 : 1],
      )
    : randomInteger(...LENGTH_RANGES[style]);
}

// Places ordered colors along the phase.
function layoutStyleColors(
  style: LayerGradientStyleId,
  variant: LayerGradientVariantId,
  colors: readonly string[],
  { background, crisp }: StyleContext,
): AgeGradientStop[] {
  switch (style) {
    // Background to color, then holds. Early arrives soon; Late waits.
    case 'rise': {
      const [start, end] = variant === 'early'
        ? [0, randomInteger(30, 65)]
        : [randomInteger(35, 70), 100];

      return placeColorsInWindow(colors, start, end, choose(WINDOW_EASES));
    }
    // Color to background. Flash drops soon; Linger holds the color first.
    case 'fade': {
      const [start, end] = variant === 'flash'
        ? [0, randomInteger(20, 55)]
        : [randomInteger(35, 70), 100];

      return placeColorsInWindow(colors, start, end, choose(WINDOW_EASES));
    }
    // A band of color at one age that does not repeat.
    case 'ring': {
      const near = variant === 'near';
      const start = near ? randomInteger(0, 6) : randomInteger(30, 60);
      const width = near ? randomInteger(18, 40) : randomInteger(12, 30);

      return placeColorsInWindow(
        colors,
        start,
        Math.min(100, start + width),
        choose(WINDOW_EASES),
      );
    }
    // One color becomes another, never the background. Two-tone switches
    // once, around a random point; Path travels across the whole phase.
    case 'shift': {
      if (variant === 'two-tone') {
        const center = randomInteger(25, 75);
        const halfWidth = randomInteger(5, 20);

        return placeColorsInWindow(colors, center - halfWidth, center + halfWidth);
      }

      return placeColorsInWindow(colors, 0, 100, choose(WINDOW_EASES));
    }
    // Wide windows over the background, looping. Sweep is one window of
    // every color; Bands are several windows of one to three colors.
    case 'pulse':
      return createSpreadWindowStops(
        variant === 'sweep' ? [colors] : splitIntoBands(colors, crisp),
        background.hex,
      );
    // Narrow windows at the start of the cycle, then the background for a
    // long rest, looping: a band travels through a grown pattern in birth
    // order. Single spreads up to four colors across one window (evenly, or
    // as a comet with a sharp leading edge on the low-phase side where cells
    // enter, led by the first color); Train is two or three narrow windows,
    // one color each.
    case 'streak':
      return variant === 'train'
        ? createTrainStops(
            colors.slice(0, crisp ? 2 : 3),
            background.hex,
            randomInteger(3, 6),
            randomInteger(2, 6),
          )
        : placeColorsInWindow(
            [background.hex, ...colors.slice(0, 4), background.hex],
            0,
            randomInteger(8, 24),
            rollChance(COMET_CHANCE) ? COMET_EASE : 1,
          );
    // Colors around a closed loop that never touches the background.
    case 'flow':
      return createFlowGradientStopsFromColors(closeColorLoop(colors));
  }
}

// Colors for a shuffle: the locked palette's, or up to four drawn for the
// style (its swatches), with the background or a color just off it where the
// style rests. Crisp edges need two stops per color run, so crisp shuffles use
// fewer colors.
function pickStyleColors(
  style: LayerGradientStyleId,
  variant: LayerGradientVariantId,
  context: StyleContext,
  sourceColors?: readonly string[],
): StyleColors {
  if (sourceColors) {
    return {
      colors: pickSourceStyleColors(style, variant, context, sourceColors),
      swatches: sourceColors,
    };
  }

  const { background, crisp, layer } = context;

  switch (style) {
    case 'rise': {
      const swatches = createRiseColors(background, randomInteger(3, 4));

      return {
        colors: [createNearBackgroundColor(background), ...swatches],
        swatches,
      };
    }
    case 'fade': {
      if (layer === 'trails') {
        return createTrailFadeColors(background);
      }

      const swatches = createAgeFadeColors(
        background,
        randomInteger(2, crisp ? 3 : 4),
      );

      return { colors: [...swatches, background.hex], swatches };
    }
    case 'ring': {
      // Age rings rest on a color just off the background, so grown
      // patterns stay faintly visible.
      const restColor = layer === 'age'
        ? createNearBackgroundColor(background)
        : background.hex;
      const swatches = createHueWalk(
        background,
        randomInteger(1, 3),
        choose([24, 48, 90]),
      );

      return { colors: [restColor, ...swatches, restColor], swatches };
    }
    case 'shift':
      return asSwatches(
        variant === 'two-tone'
          ? createTwoToneColors(background)
          : createHueWalk(
              background,
              randomInteger(3, 4),
              choose([40, 64, 90]),
              (index) => (index % 2 === 0 ? 'bright' : 'mid'),
            ),
      );
    case 'pulse': {
      const count = rollPulseColorCount(variant, crisp);
      const swatches = createHueWalk(
        background,
        Math.min(count, PALETTE_SIZE),
        choose([34, 68, 126, 180]),
        (index) => (index % 3 === 2 ? 'mid' : 'bright'),
      );

      return { colors: cycleColors(swatches, count), swatches };
    }
    case 'streak':
      return asSwatches(
        variant === 'train'
          ? createHueWalk(
              background,
              crisp ? 2 : randomInteger(2, 3),
              choose([96, 128, 152, 180]),
            )
          // Head first: a bright color.
          : createHueWalk(
              background,
              randomInteger(2, 4),
              choose([20, 36, 56, 88, 120]),
              (index) => (
                index === 0 ? 'bright' : choose(['bright', 'mid'] as const)
              ),
            ),
      );
    case 'flow': {
      const swatches = createFlowColorPath({
        colorCount: crisp ? randomInteger(3, 4) : PALETTE_SIZE,
        createColor: (hue, index) => createVisualFamilyAccentColor(
          background,
          hue,
          index % 2 === 0 ? 'bright' : 'mid',
        ),
        hueSpan: variant === 'close'
          ? 'medium'
          : choose(['wide', 'spectrum'] as const),
        startHue: background.paletteHue + randomInteger(-36, 36),
      });

      return {
        colors: crisp ? swatches : addHueMidpoints(swatches),
        swatches,
      };
    }
  }
}

// A locked palette's colors for a style.
function pickSourceStyleColors(
  style: LayerGradientStyleId,
  variant: LayerGradientVariantId,
  { background, crisp, layer }: StyleContext,
  sourceColors: readonly string[],
): string[] {
  switch (style) {
    case 'rise':
      return [
        background.hex,
        ...sortColorsByBackgroundContrast(
          sourceColors,
          background.hex,
          'ascending',
        ).slice(0, 5),
      ];
    case 'fade':
      return [
        ...sortColorsByBackgroundContrast(
          sourceColors,
          background.hex,
          'descending',
        ).slice(0, 5),
        background.hex,
      ];
    case 'ring': {
      const restColor = layer === 'age'
        ? createNearBackgroundColor(background)
        : background.hex;

      return [
        restColor,
        ...createRandomColorOrder(sourceColors).slice(0, 3),
        restColor,
      ];
    }
    case 'shift':
      return pickShiftSourceColors(
        background,
        sourceColors,
        variant === 'two-tone' ? 2 : crisp ? 4 : 5,
      );
    case 'pulse':
      return cycleColors(
        createRandomColorOrder(sourceColors),
        rollPulseColorCount(variant, crisp),
      );
    case 'streak':
      return variant === 'train'
        ? cycleColors(
            createRandomColorOrder(sourceColors),
            crisp ? 2 : randomInteger(2, 3),
          )
        // Head first: the most vivid color.
        : sortColorsByBackgroundContrast(
            sourceColors,
            background.hex,
            'descending',
          ).slice(0, 4);
    case 'flow':
      return pickFlowSourceColors(
        sourceColors,
        variant,
        crisp ? randomInteger(3, 5) : randomInteger(4, 7),
      );
  }
}

function rollPulseColorCount(variant: LayerGradientVariantId, crisp: boolean) {
  return variant === 'sweep'
    ? randomInteger(3, crisp ? 4 : 6)
    : crisp ? 2 : randomInteger(2, 6);
}

function asSwatches(colors: string[]): StyleColors {
  return { colors, swatches: colors };
}

// Steps from just off the background toward a vivid color near the
// background's palette hue.
function createRiseColors(background: ColorContext, count: number) {
  const targetHue = background.paletteHue + randomInteger(-14, 14);

  return Array.from({ length: count }, (_, index) => {
    const progress = (index + 1) / count;

    return hslToHex(
      lerp(background.paletteHue, targetHue, progress),
      lerp(Math.max(background.hsl.saturation, 42), randomInteger(78, 100), progress),
      lerp(
        background.isLight ? randomInteger(44, 56) : randomInteger(18, 30),
        background.isLight ? randomInteger(18, 38) : randomInteger(72, 94),
        progress,
      ),
    );
  });
}

// Steps from a vivid color toward the background.
function createAgeFadeColors(background: ColorContext, count: number) {
  const startHue = background.paletteHue + randomInteger(-14, 14);

  return Array.from({ length: count }, (_, index) => {
    const progress = index / count;

    return hslToHex(
      lerp(startHue, background.hsl.hue, progress),
      lerp(randomInteger(72, 100), background.hsl.saturation, progress),
      lerp(
        background.isLight ? randomInteger(18, 38) : randomInteger(76, 94),
        background.hsl.lightness,
        progress,
      ),
    );
  });
}

// Trails fade through one of five color characters. A burnout ends on a dark
// swatch; the others end just off the background.
function createTrailFadeColors(background: ColorContext): StyleColors {
  const variant = choose(['ember', 'ash', 'ghost', 'electric', 'burnout'] as const);
  const hue =
    variant === 'ember' || variant === 'burnout'
      ? choose([randomInteger(0, 32), randomInteger(330, 358), randomInteger(36, 54)])
      : variant === 'ash'
        ? randomInteger(190, 230)
        : variant === 'ghost'
          ? choose([randomInteger(170, 205), randomInteger(205, 245), randomInteger(265, 300)])
          : background.paletteHue + choose([72, 126, 180, 226]);
  const aliveColor =
    variant === 'ash'
      ? hslToHex(hue, randomInteger(8, 24), background.isLight ? randomInteger(18, 34) : randomInteger(78, 94))
      : createVisualFamilyAccentColor(
          // Fire stays vivid: its middle is always saturated.
          variant === 'ember' || variant === 'burnout'
            ? { ...background, pastel: false }
            : background,
          hue,
          'bright',
        );
  const midColor =
    variant === 'ember' || variant === 'burnout'
      ? hslToHex(hue + randomInteger(-18, 18), randomInteger(76, 100), randomInteger(38, 66))
      : variant === 'ash'
        ? hslToHex(hue, randomInteger(6, 20), background.isLight ? randomInteger(34, 48) : randomInteger(54, 72))
        : createVisualFamilyAccentColor(background, hue + randomInteger(22, 58), 'mid');
  const lowColor =
    variant === 'burnout'
      ? hslToHex(hue + randomInteger(-8, 18), randomInteger(50, 78), background.isLight ? randomInteger(36, 52) : randomInteger(18, 34))
      : createNearBackgroundColor(background, 8);

  return {
    colors: [aliveColor, midColor, lowColor, background.hex],
    swatches: variant === 'burnout'
      ? [aliveColor, midColor, lowColor]
      : [aliveColor, midColor],
  };
}

function createTwoToneColors(background: ColorContext) {
  const hue = background.paletteHue + randomInteger(-24, 24);

  return [
    createVisualFamilyAccentColor(background, hue, 'bright'),
    createVisualFamilyAccentColor(
      background,
      hue + choose([100, 140, 180, 220]),
      choose(['bright', 'mid'] as const),
    ),
  ];
}

// Colors stepping around the hue wheel from near the background's palette
// hue, in a random direction.
function createHueWalk(
  background: ColorContext,
  count: number,
  hueStep: number,
  intensityAt: (index: number) => Intensity = () => 'bright',
) {
  const startHue = background.paletteHue + randomInteger(-24, 24);
  const direction = choose([-1, 1]);

  return Array.from({ length: count }, (_, index) => (
    createVisualFamilyAccentColor(
      background,
      startHue + direction * hueStep * index,
      intensityAt(index),
    )
  ));
}

// A Shift needs two distinct ends; a single color pairs with one just off
// the background.
function pickShiftSourceColors(
  background: ColorContext,
  sourceColors: readonly string[],
  maximumCount: number,
) {
  const ordered = createRandomColorOrder(sourceColors).slice(0, maximumCount);

  return ordered.length > 1
    ? ordered
    : [ordered[0], createNearBackgroundColor(background)];
}

// Close takes a run of neighbouring colors; Wide takes them all.
function pickFlowSourceColors(
  sourceColors: readonly string[],
  variant: LayerGradientVariantId,
  maximumCount: number,
) {
  const ordered = createRandomColorOrder(sourceColors);

  return ordered.slice(
    0,
    variant === 'close' ? Math.min(3, maximumCount) : maximumCount,
  );
}

// Midpoints in hue, saturation, and lightness between neighbouring colors
// far apart in hue, so a wide flow stays vivid instead of blending through
// grey. They are steps between swatches, not swatches, so they never carry
// more chroma than the stronger neighbour (averaging lightness toward 50%
// would otherwise raise it).
function addHueMidpoints(colors: readonly string[]) {
  return colors.flatMap((color, index) => {
    const next = colors[index + 1];

    if (!next) {
      return [color];
    }

    const from = rgbToHsl(parseHexColor(color));
    const to = rgbToHsl(parseHexColor(next));
    const delta = ((((to.hue - from.hue) % 360) + 540) % 360) - 180;

    if (Math.abs(delta) <= FLOW_MIDPOINT_HUE_STEP) {
      return [color];
    }

    const lightness = (from.lightness + to.lightness) / 2;
    const maximumChroma = Math.max(getHslChroma(from), getHslChroma(to));
    const saturation = Math.min(
      (from.saturation + to.saturation) / 2,
      maximumChroma / Math.max(0.01, getChromaScale(lightness)),
    );

    return [color, hslToHex(from.hue + delta / 2, saturation, lightness)];
  });
}

// HSL chroma is saturation scaled by how far lightness is from black or
// white.
function getChromaScale(lightness: number) {
  return 1 - Math.abs(2 * lightness / 100 - 1);
}

function getHslChroma({ lightness, saturation }: { lightness: number; saturation: number }) {
  return saturation * getChromaScale(lightness);
}

function closeColorLoop(colors: readonly string[]) {
  return [...colors, colors[0]];
}

// Two to four band windows of one to three colors each (crisp edges: two
// windows), within the stop limit: one background stop per window plus one.
function splitIntoBands(colors: readonly string[], crisp: boolean) {
  if (colors.length < 2) {
    return [colors];
  }

  const windowCount = crisp
    ? 2
    : randomInteger(
        Math.max(2, Math.ceil(colors.length / 3)),
        Math.min(4, colors.length),
      );
  const sizes = Array.from({ length: windowCount }, () => 1);

  for (let remaining = colors.length - windowCount; remaining > 0; remaining -= 1) {
    const open = sizes
      .map((size, index) => ({ size, index }))
      .filter(({ size }) => size < 3);

    sizes[choose(open.length > 0 ? open : sizes.map((size, index) => ({ size, index }))).index] += 1;
  }

  let offset = 0;

  return sizes.map((size) => {
    const window = colors.slice(offset, offset + size);

    offset += size;
    return window;
  });
}

function cycleColors(colors: readonly string[], count: number) {
  return Array.from({ length: count }, (_, index) => colors[index % colors.length]);
}

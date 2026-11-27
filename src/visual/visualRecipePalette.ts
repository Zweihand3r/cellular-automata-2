import type { AgeGradientStop } from '../constants/visualPresets';
import {
  hslToHex,
  parseHexColor,
  rgbToHsl,
} from '../utilities/colorUtils';
import { lerp } from '../utilities/numberUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import { choose, randomInteger } from '../utilities/randomUtils';
import { createNearBackgroundColor } from './visualColorGenerator';
import {
  createDivergenceSharedColor,
  createGlowColor,
  createPlasmaColor,
  createSubtleVisualFamilyColor,
  createVisualFamilyAccentColor,
  rollPaletteMood,
  type PaletteColorContext,
  type VisualFamilyLayer,
} from './visualFamilyColorGenerator';

// Age and Trails each have a palette of four swatches: the colors the layer's
// gradient is built from. Every other color in it is the background, a color
// just off the background, or a step between two swatches, so the swatches
// are the gradient's peaks. A style may use fewer than four; the rest are
// spares that later shuffles can use.
//
// A recipe says how to draw each swatch (Age a1 to a4, Trails t1
// to t4): a role, which sets saturation and lightness against the background,
// with a hue rule; a copy of the other layer's swatch, so both layers start
// from one color; or a step between two swatches of its layer.
export type SwatchId = 'a1' | 'a2' | 'a3' | 'a4' | 't1' | 't2' | 't3' | 't4';

export type PaletteRole =
  | 'bright'
  | 'mid'
  | 'subtle'
  // Divergence's shared starting color.
  | 'shared'
  // Dark and glowing ends of a tonal ramp.
  | 'deep'
  | 'glow'
  // Plasma's vivid colors at two energies.
  | 'neon-peak'
  | 'neon-anchor'
  // Nearly grey.
  | 'ash';

type HueRange = readonly [number, number];

export type SwatchHueRule =
  | {
      // Offsets in degrees from another swatch's hue, or (without `from`)
      // from the background's palette hue, with up to `jitter` either way.
      from?: SwatchId;
      offsets: readonly number[];
      jitter?: number;
      // The offsets turn one way for the whole layer, picked on each roll,
      // so a chain of swatches walks around the color wheel.
      directed?: boolean;
    }
  | { fixed: readonly HueRange[] };

export type SwatchSpec =
  | { role: PaletteRole; hue: SwatchHueRule }
  | { same: SwatchId }
  | { blend: readonly [SwatchId, SwatchId]; t: number };

export type PaletteSpec = Record<SwatchId, SwatchSpec>;

export type PaletteSwatch = {
  color: string;
  hue: number;
};

// A layer's four swatches.
export type LayerPalette = readonly PaletteSwatch[];
export type VisualPalette = Record<VisualFamilyLayer, LayerPalette>;
// The palettes of layers whose Palette lock is on.
export type KeptPalette = Partial<VisualPalette>;

// What a recipe's color paths draw from. A layer's path uses its own
// swatches.
export type PaletteColors = Record<SwatchId, string> & {
  background: string;
  // A color just off the background, fresh on each call.
  nearBackground: () => string;
};

export const PALETTE_SIZE = 4;

type SwatchMap = Partial<Record<SwatchId, PaletteSwatch>>;

const LAYER_SWATCH_IDS: Record<VisualFamilyLayer, readonly SwatchId[]> = {
  age: ['a1', 'a2', 'a3', 'a4'],
  trails: ['t1', 't2', 't3', 't4'],
};
const SWATCH_IDS: readonly SwatchId[] = [
  ...LAYER_SWATCH_IDS.age,
  ...LAYER_SWATCH_IDS.trails,
];
// A redrawn swatch moves at least this far from its previous hue when its
// offsets allow; otherwise it takes the offset farthest from it.
const FRESH_HUE_DISTANCE = 38;
// Swatches rebuilt from a gradient keep at least this far apart in hue while
// the gradient has enough colors.
const DISTINCT_HUE_DISTANCE = 24;

// A full roll's palette: every swatch drawn, except the kept layers'.
export function createRecipePalette(
  spec: PaletteSpec,
  backgroundColor: string,
  kept: KeptPalette = {},
): VisualPalette {
  // One mood (vivid or, now and then, pastel) for every swatch drawn.
  const background = rollPaletteMood(createColorContext(backgroundColor));

  return toVisualPalette(
    fillSwatches(spec, toSwatchMap(kept), background),
    background,
  );
}

// Draws one layer's swatches again, away from their previous hues. The other
// layer's stay, and so do the links to them: a copied swatch is copied back,
// and a hue placed from the other layer is placed from it again.
export function rerollRecipeLayerPalette(
  spec: PaletteSpec,
  palette: VisualPalette,
  layer: VisualFamilyLayer,
  backgroundColor: string,
): LayerPalette {
  // The layer rolls its own mood.
  const background = rollPaletteMood(createColorContext(backgroundColor));
  const other: VisualFamilyLayer = layer === 'age' ? 'trails' : 'age';
  const swatches = fillSwatches(
    spec,
    toSwatchMap({ [other]: palette[other] }),
    background,
    toSwatchMap(palette),
  );

  return toVisualPalette(swatches, background)[layer];
}

export function createPaletteColors(
  palette: VisualPalette,
  backgroundColor: string,
): PaletteColors {
  const background = createColorContext(backgroundColor);
  const swatches = toSwatchMap(palette);
  const color = (id: SwatchId) => swatches[id]?.color ?? background.hex;

  return {
    a1: color('a1'),
    a2: color('a2'),
    a3: color('a3'),
    a4: color('a4'),
    t1: color('t1'),
    t2: color('t2'),
    t3: color('t3'),
    t4: color('t4'),
    background: background.hex,
    nearBackground: () => createNearBackgroundColor(background),
  };
}

// A layer palette from the colors a style shuffle drew, in gradient order,
// with spares for the slots it did not use, in the shuffle's mood.
export function createLayerPalette(
  colors: readonly string[],
  backgroundColor: string,
  pastel = false,
): LayerPalette {
  return fillSpares(
    getDistinctColors(colors).slice(0, PALETTE_SIZE).map(toSwatch),
    { ...createColorContext(backgroundColor), pastel },
  );
}

// Presets, startup looks, snapshots, and stop color shuffles carry only
// gradients, so a layer's swatches are its gradient's strongest colors (the
// farthest from grey, spread in hue), in gradient order, with spares when it
// has fewer than four. Colors just off the background are not swatches.
export function deriveLayerPalette(
  stops: readonly AgeGradientStop[],
  backgroundColor: string,
): LayerPalette {
  const background = createColorContext(backgroundColor);
  const candidates = getDistinctColors(stops.map((stop) => stop.color))
    .filter((color) => !isNearBackground(color, background));
  const chosen = new Set(pickStrongestColors(candidates, PALETTE_SIZE));

  return fillSpares(
    candidates.filter((color) => chosen.has(color)).map(toSwatch),
    background,
  );
}

export function getPaletteColors(palette: LayerPalette) {
  return palette.map((swatch) => swatch.color);
}

// Which swatches the layer's gradient uses; the others are spares.
export function getSwatchUsage(
  palette: LayerPalette,
  stops: readonly AgeGradientStop[],
) {
  const colors = new Set(stops.map((stop) => stop.color.toLowerCase()));

  return palette.map((swatch) => colors.has(swatch.color.toLowerCase()));
}

// The swatches either layer's gradient uses, for Refractory.
export function getUsedSwatchColors(
  palette: VisualPalette,
  gradients: Record<VisualFamilyLayer, readonly AgeGradientStop[]>,
) {
  return getDistinctColors((['age', 'trails'] as const).flatMap((layer) => {
    const usage = getSwatchUsage(palette[layer], gradients[layer]);

    return palette[layer]
      .filter((_, index) => usage[index])
      .map((swatch) => swatch.color);
  }));
}

function fillSwatches(
  spec: PaletteSpec,
  kept: SwatchMap,
  background: ColorContext,
  previous: SwatchMap = {},
): SwatchMap {
  const swatches: SwatchMap = { ...kept };
  const directions: Record<VisualFamilyLayer, number> = {
    age: choose([-1, 1]),
    trails: choose([-1, 1]),
  };
  let pending = SWATCH_IDS.filter((id) => !swatches[id]);

  // Swatches resolve once what they are drawn from exists; a swatch with
  // nothing ready (a cycle) is drawn from the background's palette hue.
  while (pending.length > 0) {
    const next = pending.find((id) => isSwatchReady(spec, id, swatches))
      ?? pending[0];

    swatches[next] = resolveSwatch(
      spec,
      next,
      swatches,
      background,
      directions,
      previous[next]?.hue,
    );
    pending = pending.filter((id) => id !== next);
  }

  return swatches;
}

function isSwatchReady(spec: PaletteSpec, id: SwatchId, swatches: SwatchMap) {
  const swatch = spec[id];

  if (findCopyOf(spec, id, swatches)) {
    return true;
  }

  if ('same' in swatch) {
    return Boolean(swatches[swatch.same]);
  }

  if ('blend' in swatch) {
    return swatch.blend.every((source) => swatches[source]);
  }

  return 'fixed' in swatch.hue
    || !swatch.hue.from
    || Boolean(swatches[swatch.hue.from]);
}

// A placed swatch that copies this one (the other layer's, kept): copying it
// back keeps the two layers starting from one color.
function findCopyOf(spec: PaletteSpec, id: SwatchId, swatches: SwatchMap) {
  const copy = SWATCH_IDS.find((other) => {
    const swatch = spec[other];

    return 'same' in swatch && swatch.same === id && swatches[other];
  });

  return copy ? swatches[copy] : undefined;
}

function resolveSwatch(
  spec: PaletteSpec,
  id: SwatchId,
  swatches: SwatchMap,
  background: ColorContext,
  directions: Record<VisualFamilyLayer, number>,
  previousHue: number | undefined,
): PaletteSwatch {
  const copy = findCopyOf(spec, id, swatches);
  const swatch = spec[id];

  if (copy) {
    return copy;
  }

  if ('same' in swatch) {
    return swatches[swatch.same] ?? createSpareSwatch([], background);
  }

  if ('blend' in swatch) {
    const [from, to] = swatch.blend.map((source) => swatches[source]);

    return from && to
      ? blendSwatches(from, to, swatch.t)
      : from ?? to ?? createSpareSwatch([], background);
  }

  const hue = normalizeHue(pickSwatchHue(
    spec,
    id,
    swatch.hue,
    swatches,
    background,
    directions,
    previousHue,
  ));

  return { color: createRoleColor(background, hue, swatch.role), hue };
}

function pickSwatchHue(
  spec: PaletteSpec,
  id: SwatchId,
  rule: SwatchHueRule,
  swatches: SwatchMap,
  background: ColorContext,
  directions: Record<VisualFamilyLayer, number>,
  previousHue: number | undefined,
) {
  if ('fixed' in rule) {
    const [start, end] = choose(rule.fixed);

    return randomInteger(start, end);
  }

  const from = rule.from ? swatches[rule.from] : undefined;

  if (from) {
    return pickFreshHue(
      from.hue,
      directOffsets(rule.offsets, rule.directed, directions[getLayer(id)]),
      rule.jitter ?? 0,
      previousHue,
    );
  }

  // A swatch another placed swatch was drawn from (the kept layer's) goes
  // back from it, so their relation holds.
  const dependant = SWATCH_IDS.find((other) => {
    const swatch = spec[other];

    return 'hue' in swatch && !('fixed' in swatch.hue)
      && swatch.hue.from === id && swatches[other];
  });
  const dependantSpec = dependant ? spec[dependant] : undefined;
  const dependantSwatch = dependant ? swatches[dependant] : undefined;

  if (
    dependant && dependantSwatch && dependantSpec && 'hue' in dependantSpec
    && !('fixed' in dependantSpec.hue)
  ) {
    return pickFreshHue(
      dependantSwatch.hue,
      directOffsets(
        dependantSpec.hue.offsets,
        dependantSpec.hue.directed,
        directions[getLayer(dependant)],
      ).map((offset) => -offset),
      dependantSpec.hue.jitter ?? 0,
      previousHue,
    );
  }

  return pickFreshHue(
    background.paletteHue,
    directOffsets(rule.offsets, rule.directed, directions[getLayer(id)]),
    rule.jitter ?? 0,
    previousHue,
  );
}

function directOffsets(
  offsets: readonly number[],
  directed: boolean | undefined,
  direction: number,
) {
  return directed ? offsets.map((offset) => offset * direction) : offsets;
}

function pickFreshHue(
  base: number,
  offsets: readonly number[],
  jitter: number,
  previousHue: number | undefined,
) {
  const candidates = (offsets.length > 0 ? offsets : [0]).map(
    (offset) => base + offset + randomInteger(-jitter, jitter),
  );

  if (previousHue === undefined) {
    return choose(candidates);
  }

  const fresh = candidates.filter(
    (hue) => circularHueDistance(hue, previousHue) >= FRESH_HUE_DISTANCE,
  );

  return fresh.length > 0
    ? choose(fresh)
    : candidates.reduce((farthest, hue) => (
        circularHueDistance(hue, previousHue)
          > circularHueDistance(farthest, previousHue)
          ? hue
          : farthest
      ));
}

function createRoleColor(
  background: ColorContext,
  hue: number,
  role: PaletteRole,
) {
  switch (role) {
    case 'bright':
    case 'mid':
      return createVisualFamilyAccentColor(background, hue, role);
    case 'subtle':
      return createSubtleVisualFamilyColor(background, hue);
    case 'shared':
      return createDivergenceSharedColor(background, hue);
    case 'neon-peak':
      return createPlasmaColor(background, hue, 'peak');
    case 'neon-anchor':
      return createPlasmaColor(background, hue, 'anchor');
    case 'deep':
      return hslToHex(
        hue,
        randomInteger(58, 88),
        background.isLight ? randomInteger(20, 28) : randomInteger(12, 18),
      );
    case 'glow':
      return createGlowColor(background, hue);
    case 'ash':
      return hslToHex(
        hue,
        randomInteger(6, 20),
        background.isLight ? randomInteger(34, 48) : randomInteger(54, 72),
      );
  }
}

// `t` of the way from one swatch to another in hue, saturation, and
// lightness.
function blendSwatches(
  from: PaletteSwatch,
  to: PaletteSwatch,
  t: number,
): PaletteSwatch {
  const start = rgbToHsl(parseHexColor(from.color));
  const end = rgbToHsl(parseHexColor(to.color));
  const hue = normalizeHue(from.hue + hueDelta(from.hue, to.hue) * t);

  return {
    color: hslToHex(
      hue,
      lerp(start.saturation, end.saturation, t),
      lerp(start.lightness, end.lightness, t),
    ),
    hue,
  };
}

function fillSpares(
  swatches: readonly PaletteSwatch[],
  background: PaletteColorContext,
): LayerPalette {
  const filled = [...swatches];

  while (filled.length < PALETTE_SIZE) {
    filled.push(createSpareSwatch(filled, background));
  }

  return filled;
}

// A spare near the layer's first swatch in hue (or the background's palette
// hue), bright or mid.
function createSpareSwatch(
  swatches: readonly PaletteSwatch[],
  background: ColorContext,
): PaletteSwatch {
  const hue = normalizeHue(
    (swatches[0]?.hue ?? background.paletteHue)
      + choose([30, -30, 60, -60, 150, -150])
      + randomInteger(-8, 8),
  );

  return {
    color: createVisualFamilyAccentColor(
      background,
      hue,
      choose(['bright', 'mid'] as const),
    ),
    hue,
  };
}

// The strongest colors (most chroma), skipping ones close in hue to a color
// already picked until there are no others.
function pickStrongestColors(colors: readonly string[], count: number) {
  const byChroma = [...colors].sort(
    (left, right) => getChroma(right) - getChroma(left),
  );
  const chosen: string[] = [];

  for (const color of byChroma) {
    if (
      chosen.length < count
      && chosen.every((other) => (
        circularHueDistance(getHue(color), getHue(other))
          >= DISTINCT_HUE_DISTANCE
      ))
    ) {
      chosen.push(color);
    }
  }

  for (const color of byChroma) {
    if (chosen.length < count && !chosen.includes(color)) {
      chosen.push(color);
    }
  }

  return chosen;
}

// Within a few steps of the background's own hue, saturation, and lightness
// (see createNearBackgroundColor).
function isNearBackground(color: string, background: ColorContext) {
  const hsl = rgbToHsl(parseHexColor(color));
  const target = background.hsl;

  return Math.abs(hsl.lightness - target.lightness) <= 12
    && Math.abs(hsl.saturation - target.saturation) <= 16
    && (
      circularHueDistance(hsl.hue, target.hue) <= 20
      || Math.max(hsl.saturation, target.saturation) < 12
    );
}

function toSwatch(color: string): PaletteSwatch {
  return { color, hue: getHue(color) };
}

function toSwatchMap(palette: KeptPalette): SwatchMap {
  const swatches: SwatchMap = {};

  for (const layer of ['age', 'trails'] as const) {
    LAYER_SWATCH_IDS[layer].forEach((id, index) => {
      const swatch = palette[layer]?.[index];

      if (swatch) {
        swatches[id] = swatch;
      }
    });
  }

  return swatches;
}

function toVisualPalette(
  swatches: SwatchMap,
  background: ColorContext,
): VisualPalette {
  const layerPalette = (layer: VisualFamilyLayer) => fillSpares(
    LAYER_SWATCH_IDS[layer].flatMap((id) => {
      const swatch = swatches[id];

      return swatch ? [swatch] : [];
    }),
    background,
  );

  return { age: layerPalette('age'), trails: layerPalette('trails') };
}

function getLayer(id: SwatchId): VisualFamilyLayer {
  return id.startsWith('a') ? 'age' : 'trails';
}

function getDistinctColors(colors: readonly string[]) {
  const seen = new Set<string>();

  return colors.filter((color) => {
    const normalized = color.toLowerCase();

    if (seen.has(normalized)) {
      return false;
    }

    seen.add(normalized);
    return true;
  });
}

function getChroma(color: string) {
  const { red, green, blue } = parseHexColor(color);

  return Math.max(red, green, blue) - Math.min(red, green, blue);
}

function getHue(color: string) {
  return rgbToHsl(parseHexColor(color)).hue;
}

// Signed shortest turn from one hue to another, in (-180, 180].
function hueDelta(from: number, to: number) {
  return ((((to - from) % 360) + 540) % 360) - 180;
}

function circularHueDistance(left: number, right: number) {
  return Math.abs(hueDelta(left, right));
}

function normalizeHue(hue: number) {
  return ((hue % 360) + 360) % 360;
}

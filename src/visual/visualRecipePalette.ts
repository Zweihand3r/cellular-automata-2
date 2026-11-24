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
  createPlasmaColor,
  createSubtleVisualFamilyColor,
  createVisualFamilyAccentColor,
  type VisualFamilyLayer,
} from './visualFamilyColorGenerator';

// A visual style's palette: up to four anchor colors (a to d). Each anchor
// belongs to Age, Trails, or both; a role sets its saturation and lightness
// against the background, and a hue rule places it on the color wheel. A
// recipe's color paths are built from its anchors, so a full roll makes a
// fresh palette, while rerolling one layer keeps every anchor that layer does
// not own and draws fresh hues for the rest.
export type PaletteAnchorId = 'a' | 'b' | 'c' | 'd';
export type PaletteOwner = VisualFamilyLayer | 'shared';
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

export type PaletteAnchorSpec = {
  owner: PaletteOwner;
  role: PaletteRole;
  // Offsets in degrees from another anchor's hue, or (without `from`) from
  // the background's palette hue, with up to `jitter` either way; or fixed
  // hue windows.
  hue:
    | {
        from?: PaletteAnchorId;
        offsets: readonly number[];
        jitter?: number;
      }
    | { fixed: readonly HueRange[] };
};

export type PaletteSpec = Partial<Record<PaletteAnchorId, PaletteAnchorSpec>>;

export type PaletteAnchor = {
  color: string;
  hue: number;
};

export type RecipePalette = Partial<Record<PaletteAnchorId, PaletteAnchor>>;

// What a recipe's color paths draw from.
export type PaletteColors = Record<PaletteAnchorId, string> & {
  background: string;
  // A color just off the background, fresh on each call.
  nearBackground: () => string;
  hue: (anchor: PaletteAnchorId) => number;
  // A color in `role` at an anchor's hue plus `offset` degrees.
  shade: (anchor: PaletteAnchorId, offset: number, role: PaletteRole) => string;
  // A color in `role` at an absolute hue.
  color: (hue: number, role: PaletteRole) => string;
  // A color in `role` at a hue `t` of the way from one anchor to another.
  between: (
    from: PaletteAnchorId,
    to: PaletteAnchorId,
    t: number,
    role: PaletteRole,
  ) => string;
  // `count` colors blending hue, saturation, and lightness from one anchor
  // to another, both ends included.
  ramp: (from: PaletteAnchorId, to: PaletteAnchorId, count: number) => string[];
};

const ANCHOR_IDS: readonly PaletteAnchorId[] = ['a', 'b', 'c', 'd'];
// A rerolled anchor moves at least this far from its previous hue when its
// offsets allow; otherwise it takes the offset farthest from it.
const FRESH_HUE_DISTANCE = 38;

export function createRecipePalette(
  spec: PaletteSpec,
  backgroundColor: string,
): RecipePalette {
  return fillPaletteAnchors(spec, {}, createColorContext(backgroundColor));
}

// Keeps the anchors `layer` does not own (shared ones included) and draws the
// rest again, away from their previous hues.
export function rerollRecipePalette(
  spec: PaletteSpec,
  palette: RecipePalette,
  layer: VisualFamilyLayer,
  backgroundColor: string,
): RecipePalette {
  const background = createColorContext(backgroundColor);
  const owned = ANCHOR_IDS.filter((id) => spec[id]?.owner === layer);
  const kept: RecipePalette = {};

  for (const id of ANCHOR_IDS) {
    if (spec[id] && !owned.includes(id) && palette[id]) {
      kept[id] = palette[id];
    }
  }

  return fillPaletteAnchors(spec, kept, background, palette);
}

// Presets, startup looks, and snapshots carry gradients but no palette, so
// their anchors come from each layer's most saturated colors: Age's (and
// shared) anchors from Age, Trails' from Trails.
export function deriveRecipePalette(
  spec: PaletteSpec,
  layerColors: Record<VisualFamilyLayer, readonly string[]>,
): RecipePalette {
  const pools: Record<VisualFamilyLayer, string[]> = {
    age: sortBySaturation(layerColors.age),
    trails: sortBySaturation(layerColors.trails),
  };
  const palette: RecipePalette = {};
  const ordered = [
    ...ANCHOR_IDS.filter((id) => spec[id]?.owner === 'shared'),
    ...ANCHOR_IDS.filter((id) => spec[id] && spec[id]?.owner !== 'shared'),
  ];

  for (const id of ordered) {
    const owner = spec[id]?.owner;
    const pool = owner === 'trails' ? pools.trails : pools.age;
    const fallback = owner === 'trails' ? layerColors.trails : layerColors.age;
    const color = pool.shift() ?? fallback[0] ?? layerColors.age[0]
      ?? layerColors.trails[0];

    if (color) {
      palette[id] = { color, hue: getHue(color) };
    }
  }

  return palette;
}

export function createPaletteColors(
  palette: RecipePalette,
  backgroundColor: string,
): PaletteColors {
  const background = createColorContext(backgroundColor);
  const anchor = (id: PaletteAnchorId) => palette[id] ?? {
    color: createVisualFamilyAccentColor(background, background.paletteHue, 'bright'),
    hue: background.paletteHue,
  };
  const color = (hue: number, role: PaletteRole) => (
    createRoleColor(background, hue, role)
  );

  return {
    a: anchor('a').color,
    b: anchor('b').color,
    c: anchor('c').color,
    d: anchor('d').color,
    background: background.hex,
    nearBackground: () => createNearBackgroundColor(background),
    hue: (id) => anchor(id).hue,
    shade: (id, offset, role) => color(anchor(id).hue + offset, role),
    color,
    between: (from, to, t, role) => {
      const fromHue = anchor(from).hue;

      return color(fromHue + hueDelta(fromHue, anchor(to).hue) * t, role);
    },
    ramp: (from, to, count) => blendColors(anchor(from).color, anchor(to).color, count),
  };
}

function fillPaletteAnchors(
  spec: PaletteSpec,
  kept: RecipePalette,
  background: ColorContext,
  previous: RecipePalette = {},
): RecipePalette {
  const palette: RecipePalette = { ...kept };
  let pending = ANCHOR_IDS.filter((id) => spec[id] && !palette[id]);

  // Anchors resolve once the anchor they are placed from exists; a root
  // whose dependants were kept is placed back from one of them.
  while (pending.length > 0) {
    const ready = pending.filter((id) => {
      const hue = spec[id]?.hue;

      return !hue || 'fixed' in hue || !hue.from || palette[hue.from];
    });
    const next = ready[0] ?? pending[0];
    const anchorSpec = spec[next];

    if (anchorSpec) {
      const hue = pickAnchorHue(spec, next, palette, background, previous[next]?.hue);

      palette[next] = {
        color: createRoleColor(background, hue, anchorSpec.role),
        hue: normalizeHue(hue),
      };
    }

    pending = pending.filter((id) => id !== next);
  }

  return palette;
}

function pickAnchorHue(
  spec: PaletteSpec,
  id: PaletteAnchorId,
  palette: RecipePalette,
  background: ColorContext,
  previousHue: number | undefined,
) {
  const hue = spec[id]?.hue;

  if (!hue) {
    return background.paletteHue;
  }

  if ('fixed' in hue) {
    const [start, end] = choose(hue.fixed);

    return randomInteger(start, end);
  }

  const jitter = hue.jitter ?? 0;
  const from = hue.from ? palette[hue.from] : undefined;

  if (from) {
    return pickFreshHue(from.hue, hue.offsets, jitter, previousHue);
  }

  // A root (or an anchor whose source is not placed yet) goes back from a
  // placed anchor that was placed from it, keeping their relation.
  const dependant = ANCHOR_IDS.find((otherId) => {
    const otherHue = spec[otherId]?.hue;

    return otherHue && !('fixed' in otherHue) && otherHue.from === id
      && palette[otherId];
  });
  const dependantHue = dependant ? spec[dependant]?.hue : undefined;

  if (dependant && dependantHue && !('fixed' in dependantHue)) {
    return pickFreshHue(
      palette[dependant]?.hue ?? background.paletteHue,
      dependantHue.offsets.map((offset) => -offset),
      dependantHue.jitter ?? 0,
      previousHue,
    );
  }

  return pickFreshHue(background.paletteHue, hue.offsets, jitter, previousHue);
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
      return hslToHex(
        hue,
        randomInteger(92, 100),
        background.isLight ? randomInteger(46, 52) : randomInteger(62, 70),
      );
    case 'ash':
      return hslToHex(
        hue,
        randomInteger(6, 20),
        background.isLight ? randomInteger(34, 48) : randomInteger(54, 72),
      );
  }
}

function blendColors(from: string, to: string, count: number) {
  const start = rgbToHsl(parseHexColor(from));
  const end = rgbToHsl(parseHexColor(to));
  const delta = hueDelta(start.hue, end.hue);

  return Array.from({ length: Math.max(2, count) }, (_, index) => {
    const progress = index / (Math.max(2, count) - 1);

    if (index === 0) {
      return from;
    }

    if (progress === 1) {
      return to;
    }

    return hslToHex(
      start.hue + delta * progress,
      lerp(start.saturation, end.saturation, progress),
      lerp(start.lightness, end.lightness, progress),
    );
  });
}

function sortBySaturation(colors: readonly string[]) {
  return [...colors].sort((left, right) => (
    rgbToHsl(parseHexColor(right)).saturation
    - rgbToHsl(parseHexColor(left)).saturation
  ));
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

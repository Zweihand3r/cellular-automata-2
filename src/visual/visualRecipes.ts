import type { VisualFamilyStrategyId } from '../constants/visualPresets';
import { choose, randomInteger } from '../utilities/randomUtils';
import { createFlowColorPath, type FlowHueSpan } from './flowGradientGenerator';
import type {
  LayerGradientSpec,
  LengthRange,
} from './layerGradientRandomizer';
import type { VisualFamilyRefractoryBridgeId } from './visualFamilyRefractoryGenerator';
import type {
  PaletteAnchorId,
  PaletteColors,
  PaletteSpec,
} from './visualRecipePalette';

// A visual style as a recipe: a palette, weighted forms that give Age and
// Trails a layer style and a color path drawn from the palette, and the
// Refractory bridge between them. Full rolls and Active visual style rerolls
// both run the recipe, so a reroll keeps the other layer's anchors.
export type VisualRecipeLayer = LayerGradientSpec & {
  colors: (palette: PaletteColors) => string[];
};

export type VisualRecipeForm = {
  weight: number;
  age: VisualRecipeLayer;
  trails: VisualRecipeLayer;
  // Both layers take one length from this range.
  sharedLength?: LengthRange;
  // On full rolls, Trails' length is Age's times a ratio from this range, so
  // two loops drift in and out of step.
  trailsLengthRatio?: readonly [number, number];
};

export type VisualRecipe = {
  palette: PaletteSpec;
  forms: readonly VisualRecipeForm[];
  refractory: VisualFamilyRefractoryBridgeId;
};

const POLARITY_LENGTH: LengthRange = [160, 320];

export const VISUAL_RECIPES: Record<VisualFamilyStrategyId, VisualRecipe> = {
  // Banded pulses on both layers in offset hues; Trails loop now and then.
  cycle: {
    palette: {
      a: { owner: 'age', role: 'bright', hue: { offsets: [0], jitter: 28 } },
      c: { owner: 'trails', role: 'bright', hue: { from: 'a', offsets: [72, 132, 180, 224] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'pulse',
        length: [52, 132],
        colors: (p) => pulseAccents(p, 'a'),
      },
      trails: {
        style: 'pulse',
        length: [72, 180],
        loop: 0.38,
        colors: (p) => pulseAccents(p, 'c'),
      },
    }],
    refractory: 'cycle',
  },
  // Age rises to a peak that Trails then fade from.
  'rise-fall': {
    palette: {
      b: { owner: 'shared', role: 'bright', hue: { offsets: [18], jitter: 30 } },
      a: { owner: 'age', role: 'mid', hue: { from: 'b', offsets: [-30, -60, 30, 60] } },
      c: { owner: 'trails', role: 'mid', hue: { from: 'b', offsets: [30, 66, 108] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'rise',
        variants: { late: 0.5, early: 0.5 },
        length: [150, 320],
        colors: (p) => [p.nearBackground(), p.a, p.b],
      },
      trails: {
        style: 'fade',
        variants: { flash: 0.6, linger: 0.4 },
        length: [180, 380],
        colors: (p) => [p.b, p.c, p.nearBackground(), p.background],
      },
    }],
    refractory: 'rise-fall',
  },
  // Age flares bright at birth and fades; Trails pulse in another hue.
  'flare-echo': {
    palette: {
      a: { owner: 'age', role: 'bright', hue: { offsets: [0], jitter: 24 } },
      b: { owner: 'age', role: 'bright', hue: { from: 'a', offsets: [20, 38, 56] } },
      c: { owner: 'trails', role: 'bright', hue: { from: 'a', offsets: [92, 146, 188, 236] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'fade',
        variants: { flash: 0.6, linger: 0.4 },
        length: [48, 132],
        colors: (p) => [p.a, p.b, p.nearBackground(), p.background],
      },
      trails: {
        style: 'pulse',
        length: [100, 230],
        colors: (p) => pulseAccents(p, 'c'),
      },
    }],
    refractory: 'flare-echo',
  },
  // Age loops through a hue path; Trails fade in an offset hue.
  'loop-fade': {
    palette: {
      a: { owner: 'age', role: 'bright', hue: { offsets: [0], jitter: 36 } },
      c: { owner: 'trails', role: 'bright', hue: { from: 'a', offsets: [42, 92, 152, 210] } },
      d: { owner: 'trails', role: 'mid', hue: { from: 'c', offsets: [28] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'flow',
        length: [88, 220],
        colors: (p) => flowColors(p, 'a', randomInteger(5, 6)),
      },
      trails: {
        style: 'fade',
        variants: { flash: 0.7, linger: 0.3 },
        length: [140, 340],
        colors: (p) => [p.c, p.d, p.nearBackground(), p.background],
      },
    }],
    refractory: 'loop-fade',
  },
  // A quiet Age swell; vivid Trails burn in the longer cells stay dead.
  'burn-in': {
    palette: {
      a: { owner: 'age', role: 'subtle', hue: { offsets: [0], jitter: 30 } },
      c: { owner: 'trails', role: 'mid', hue: { from: 'a', offsets: [72, 118, 164, 210] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'shift',
        variants: { path: 1 },
        length: [140, 320],
        loop: 0.22,
        colors: (p) => [p.nearBackground(), p.a, p.nearBackground()],
      },
      trails: {
        style: 'rise',
        variants: { late: 0.5, early: 0.5 },
        length: [220, 620],
        colors: (p) => [
          p.background,
          p.c,
          p.shade('c', 24, 'bright'),
          p.shade('c', 48, 'bright'),
        ],
      },
    }],
    refractory: 'burn-in',
  },
  // Both layers branch from one shared color in opposite hue directions,
  // either splitting from it or converging on it.
  divergence: {
    palette: {
      a: { owner: 'shared', role: 'shared', hue: { offsets: [0], jitter: 24 } },
      b: { owner: 'age', role: 'bright', hue: { from: 'a', offsets: [-80, -100, -130, -160] } },
      c: { owner: 'trails', role: 'bright', hue: { from: 'a', offsets: [80, 100, 130, 160] } },
    },
    forms: [
      {
        weight: 0.5,
        age: divergenceLayer('b', [130, 280], false),
        trails: divergenceLayer('c', [220, 520], false),
      },
      {
        weight: 0.5,
        age: divergenceLayer('b', [130, 280], true),
        trails: divergenceLayer('c', [220, 520], true),
      },
    ],
    refractory: 'divergence',
  },
  // Tonal ramps in opposite hues, each rising or falling, at one length.
  polarity: {
    palette: {
      a: { owner: 'age', role: 'deep', hue: { offsets: [0], jitter: 24 } },
      b: { owner: 'age', role: 'glow', hue: { from: 'a', offsets: [28] } },
      c: { owner: 'trails', role: 'deep', hue: { from: 'a', offsets: [150, 180, 210] } },
      d: { owner: 'trails', role: 'glow', hue: { from: 'c', offsets: [28] } },
    },
    forms: directionalForms(),
    refractory: 'polarity',
  },
  // Polarity with fire for Age and ice for Trails.
  heatmap: {
    palette: {
      a: { owner: 'age', role: 'deep', hue: { fixed: [[350, 359], [0, 10]] } },
      b: { owner: 'age', role: 'glow', hue: { fixed: [[18, 34]] } },
      c: { owner: 'trails', role: 'deep', hue: { fixed: [[218, 244]] } },
      d: { owner: 'trails', role: 'glow', hue: { fixed: [[186, 204]] } },
    },
    forms: directionalForms(),
    refractory: 'heatmap',
  },
  // Neon colors at alternating energies: both layers swim around closed
  // loops, or both drift along open paths.
  plasma: {
    palette: {
      a: {
        owner: 'age',
        role: 'neon-peak',
        hue: { offsets: [54, 78, 108, 138, 168, 192, 222, 252, 282, 306] },
      },
      c: {
        owner: 'trails',
        role: 'neon-peak',
        hue: { from: 'a', offsets: [150, 176, 190, 214, 240] },
      },
    },
    forms: [
      {
        weight: 0.5,
        age: {
          style: 'flow',
          length: [96, 220],
          colors: (p) => neonColors(p, 'a', [0, 62, 142, 232, 314]),
        },
        trails: {
          style: 'flow',
          length: [120, 300],
          colors: (p) => neonColors(p, 'c', [0, 70, 144, 246, 312]),
        },
      },
      {
        weight: 0.5,
        age: {
          style: 'shift',
          variants: { path: 1 },
          length: [96, 220],
          colors: (p) => neonColors(p, 'a', choose([
            [0, 76, 168, 252, 326],
            [0, 132, 224, 62, 298],
            [0, 206, 114, 286, 54],
          ])),
        },
        trails: {
          style: 'shift',
          variants: { path: 1 },
          length: [120, 300],
          colors: (p) => neonColors(p, 'c', choose([
            [0, 96, 198, 288, 52],
            [0, 188, 96, 272, 48],
            [0, 144, 272, 94, 218],
          ])),
        },
      },
    ],
    refractory: 'plasma',
  },
  // One long streak travels through a grown pattern, then rests; Trails
  // flash and fade.
  scan: {
    palette: {
      a: { owner: 'age', role: 'bright', hue: { offsets: [0], jitter: 28 } },
      b: { owner: 'age', role: 'bright', hue: { from: 'a', offsets: [32, 56, 88] } },
      c: { owner: 'trails', role: 'bright', hue: { from: 'a', offsets: [120, 180, 240] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'streak',
        variants: { single: 1 },
        length: [260, 600],
        colors: (p) => [p.a, p.b, p.shade('b', 28, 'mid')],
      },
      trails: {
        style: 'fade',
        variants: { flash: 1 },
        length: [100, 220],
        colors: (p) => [p.c, p.shade('c', 28, 'mid'), p.nearBackground(), p.background],
      },
    }],
    refractory: 'flare-echo',
  },
  // Thin, hard birth-time lines repeat across a grown pattern, like contour
  // lines on a map; Trails linger and fade.
  contour: {
    palette: {
      a: { owner: 'age', role: 'bright', hue: { offsets: [0], jitter: 28 } },
      b: { owner: 'age', role: 'bright', hue: { from: 'a', offsets: [40, 80, 140] } },
      c: { owner: 'trails', role: 'mid', hue: { from: 'a', offsets: [150, 180, 210] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'streak',
        variants: { single: 1 },
        crisp: 1,
        length: [40, 120],
        colors: (p) => [p.a, p.b],
      },
      trails: {
        style: 'fade',
        variants: { linger: 1 },
        length: [120, 260],
        colors: (p) => [p.c, p.nearBackground(), p.background],
      },
    }],
    refractory: 'rise-fall',
  },
  // Only the growth front and a halo behind it glow; Trails fade from the
  // halo's peak.
  wake: {
    palette: {
      b: { owner: 'shared', role: 'bright', hue: { offsets: [0], jitter: 30 } },
      a: { owner: 'age', role: 'mid', hue: { from: 'b', offsets: [-30, 30, -60] } },
      c: { owner: 'trails', role: 'mid', hue: { from: 'b', offsets: [40, 80, 120] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'ring',
        length: [140, 320],
        colors: (p) => {
          const rest = p.nearBackground();

          return [rest, p.a, p.b, rest];
        },
      },
      trails: {
        style: 'fade',
        variants: { flash: 0.6, linger: 0.4 },
        length: [140, 300],
        colors: (p) => [p.b, p.c, p.nearBackground(), p.background],
      },
    }],
    refractory: 'rise-fall',
  },
  // Cells flash at birth; a ghost of them reappears a while after they die.
  afterimage: {
    palette: {
      a: { owner: 'age', role: 'bright', hue: { offsets: [0], jitter: 28 } },
      b: { owner: 'age', role: 'bright', hue: { from: 'a', offsets: [24, 40] } },
      c: { owner: 'trails', role: 'bright', hue: { from: 'a', offsets: [120, 160, 200, 240] } },
      d: { owner: 'trails', role: 'mid', hue: { from: 'c', offsets: [30] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'fade',
        variants: { flash: 1 },
        length: [60, 160],
        colors: (p) => [p.a, p.b, p.nearBackground(), p.background],
      },
      trails: {
        style: 'ring',
        variants: { far: 1 },
        length: [120, 260],
        colors: (p) => [p.background, p.c, p.d, p.background],
      },
    }],
    refractory: 'flare-echo',
  },
  // Stepped, poster-like bands: a crisp Age rise and a crisp Trails shift
  // from its peak.
  terrace: {
    palette: {
      b: { owner: 'shared', role: 'bright', hue: { offsets: [0], jitter: 30 } },
      a: { owner: 'age', role: 'mid', hue: { from: 'b', offsets: [-24, -40, 24] } },
      c: { owner: 'trails', role: 'bright', hue: { from: 'b', offsets: [60, 100, 140] } },
      d: { owner: 'trails', role: 'mid', hue: { from: 'c', offsets: [40] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'rise',
        crisp: 1,
        length: [150, 300],
        colors: (p) => [p.nearBackground(), p.a, p.between('a', 'b', 0.5, 'bright'), p.b],
      },
      trails: {
        style: 'shift',
        variants: { path: 1 },
        crisp: 1,
        length: [130, 320],
        colors: (p) => [p.b, p.c, p.d],
      },
    }],
    refractory: 'rise-fall',
  },
  // Both layers loop through neighbouring hues at lengths that do not divide
  // evenly, so they drift in and out of step.
  tide: {
    palette: {
      a: { owner: 'age', role: 'bright', hue: { offsets: [0], jitter: 36 } },
      c: { owner: 'trails', role: 'bright', hue: { from: 'a', offsets: [30, 45, 60, -30, -45, -60] } },
    },
    forms: [{
      weight: 1,
      trailsLengthRatio: [1.3, 1.7],
      age: {
        style: 'flow',
        length: [120, 240],
        colors: (p) => flowColors(p, 'a', randomInteger(4, 6), 'medium'),
      },
      trails: {
        style: 'flow',
        length: [160, 400],
        colors: (p) => flowColors(p, 'c', randomInteger(4, 6), 'medium'),
      },
    }],
    refractory: 'loop-fade',
  },
  // A burn-out in the palette's hue: Age glows, deepens through a cooler
  // shade, and fades; Trails cool from that deep shade to an ash of the same
  // hue. On a warm hue it reads as fire. The deep shade is shared, so
  // rerolling either layer keeps the two burning the same color.
  ember: {
    palette: {
      b: { owner: 'shared', role: 'deep', hue: { offsets: [0], jitter: 30 } },
      a: { owner: 'age', role: 'glow', hue: { from: 'b', offsets: [24, 36, 48] } },
      c: { owner: 'trails', role: 'ash', hue: { from: 'b', offsets: [0, 16, -16] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'fade',
        length: [80, 200],
        colors: (p) => [...p.ramp('a', 'b', 3), p.nearBackground(), p.background],
      },
      trails: {
        style: 'shift',
        variants: { path: 1 },
        length: [200, 480],
        colors: (p) => [p.b, p.c, p.nearBackground()],
      },
    }],
    refractory: 'flare-echo',
  },
};

// Pulse accents around an anchor: the anchor, then bright neighbours with a
// quieter, farther color every third.
function pulseAccents(palette: PaletteColors, anchor: PaletteAnchorId) {
  return Array.from({ length: randomInteger(3, 6) }, (_, index) => {
    if (index === 0) {
      return palette[anchor];
    }

    const muted = index % 3 === 2;

    return palette.shade(
      anchor,
      muted ? choose([72, 144, 180, 226]) : choose([34, 68, 126]),
      muted ? 'mid' : 'bright',
    );
  });
}

// A hue path from an anchor, alternating bright and mid.
function flowColors(
  palette: PaletteColors,
  anchor: PaletteAnchorId,
  count: number,
  hueSpan?: FlowHueSpan,
) {
  const [, ...rest] = createFlowColorPath({
    colorCount: count,
    createColor: (hue, index) => palette.color(hue, index % 2 === 0 ? 'bright' : 'mid'),
    hueSpan,
    startHue: palette.hue(anchor),
  });

  return [palette[anchor], ...rest];
}

// Neon colors at offsets from an anchor, alternating peak and anchor energy.
function neonColors(
  palette: PaletteColors,
  anchor: PaletteAnchorId,
  offsets: readonly number[],
) {
  const peakParity = randomInteger(0, 1);

  return offsets.map((offset, index) => palette.shade(
    anchor,
    offset + randomInteger(-8, 8),
    index % 2 === peakParity ? 'neon-peak' : 'neon-anchor',
  ));
}

// From the shared color through two steps to a branch color; converging runs
// the other way.
function divergenceLayer(
  branch: PaletteAnchorId,
  length: LengthRange,
  converge: boolean,
): VisualRecipeLayer {
  return {
    style: 'shift',
    variants: { path: 1 },
    length,
    colors: (p) => {
      const path = [
        p.a,
        p.between('a', branch, 0.38, 'mid'),
        p.between('a', branch, 0.72, 'bright'),
        p[branch],
      ];

      return converge ? path.reverse() : path;
    },
  };
}

// Polarity and Heatmap: each layer's ramp rises or falls, four ways, and both
// layers share one length.
function directionalForms(): VisualRecipeForm[] {
  const ramp = (from: PaletteAnchorId, to: PaletteAnchorId, rising: boolean) => (
    (p: PaletteColors) => (rising ? p.ramp(from, to, 4) : p.ramp(to, from, 4))
  );
  const form = (ageRises: boolean, trailsRise: boolean): VisualRecipeForm => ({
    weight: 0.25,
    sharedLength: POLARITY_LENGTH,
    age: { style: 'shift', variants: { path: 1 }, colors: ramp('a', 'b', ageRises) },
    trails: { style: 'shift', variants: { path: 1 }, colors: ramp('c', 'd', trailsRise) },
  });

  return [form(true, true), form(false, false), form(true, false), form(false, true)];
}

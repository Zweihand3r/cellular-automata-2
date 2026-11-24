import type { VisualFamilyStrategyId } from '../constants/visualPresets';
import { choose, randomInteger } from '../utilities/randomUtils';
import type {
  LayerGradientSpec,
  LengthRange,
} from './layerGradientRandomizer';
import type { VisualFamilyLayer } from './visualFamilyColorGenerator';
import type { VisualFamilyRefractoryBridgeId } from './visualFamilyRefractoryGenerator';
import type {
  PaletteColors,
  PaletteSpec,
  SwatchId,
} from './visualRecipePalette';

// A recipe: how to draw each layer's four swatches,
// weighted forms that give Age and Trails a layer style and a color path
// through their own swatches, and the Refractory bridge between them. Full
// rolls and Active recipe rerolls both run the recipe, so a reroll keeps
// the other layer's swatches and the links to them. A path uses its layer's
// swatches exactly, plus the background and colors just off it; most use all
// four, and the rest leave spares.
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
  // The layer the recipe's look rests on; global rolls pick a composition
  // that shows it. Omitted: both layers carry it.
  lead?: VisualFamilyLayer;
};

type LayerSwatchIds = readonly [SwatchId, SwatchId, SwatchId, SwatchId];

const AGE: LayerSwatchIds = ['a1', 'a2', 'a3', 'a4'];
const TRAILS: LayerSwatchIds = ['t1', 't2', 't3', 't4'];
const POLARITY_LENGTH: LengthRange = [160, 320];

export const VISUAL_RECIPES: Record<VisualFamilyStrategyId, VisualRecipe> = {
  // Banded pulses on both layers in offset hues; Trails loop now and then.
  cycle: {
    palette: {
      a1: { role: 'bright', hue: { offsets: [0], jitter: 28 } },
      a2: { role: 'bright', hue: { from: 'a1', offsets: [34, 68, 126] } },
      a3: { role: 'mid', hue: { from: 'a1', offsets: [72, 144, 180, 226] } },
      a4: { role: 'bright', hue: { from: 'a1', offsets: [-34, -68] } },
      t1: { role: 'bright', hue: { from: 'a1', offsets: [72, 132, 180, 224] } },
      t2: { role: 'bright', hue: { from: 't1', offsets: [34, 68, 126] } },
      t3: { role: 'mid', hue: { from: 't1', offsets: [72, 144, 180, 226] } },
      t4: { role: 'bright', hue: { from: 't1', offsets: [-34, -68] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'pulse',
        length: [52, 132],
        colors: (p) => pulseColors(p, AGE),
      },
      trails: {
        style: 'pulse',
        length: [72, 180],
        loop: 0.38,
        colors: (p) => pulseColors(p, TRAILS),
      },
    }],
    refractory: 'cycle',
  },
  // Age walks up to a peak that Trails then fade from.
  'rise-fall': {
    palette: {
      a1: { role: 'mid', hue: { from: 'a2', offsets: [20, 30], directed: true } },
      a2: { role: 'mid', hue: { from: 'a3', offsets: [20, 30], directed: true } },
      a3: { role: 'mid', hue: { from: 'a4', offsets: [20, 30], directed: true } },
      a4: { role: 'bright', hue: { offsets: [18], jitter: 30 } },
      t1: { same: 'a4' },
      t2: { role: 'mid', hue: { from: 't1', offsets: [30, 66, 108] } },
      t3: { role: 'mid', hue: { from: 't2', offsets: [36, -36] } },
      t4: { role: 'mid', hue: { from: 't3', offsets: [20, -20] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'rise',
        variants: { late: 0.5, early: 0.5 },
        length: [150, 320],
        colors: (p) => [p.nearBackground(), ...path(p, AGE)],
      },
      trails: {
        style: 'fade',
        variants: { flash: 0.6, linger: 0.4 },
        length: [180, 380],
        colors: (p) => [...path(p, TRAILS), p.nearBackground(), p.background],
      },
    }],
    refractory: 'rise-fall',
  },
  // Age flares bright at birth and fades; Trails pulse in another hue.
  'flare-echo': {
    palette: {
      a1: { role: 'bright', hue: { offsets: [0], jitter: 24 } },
      a2: { role: 'bright', hue: { from: 'a1', offsets: [20, 38, 56], directed: true } },
      a3: { role: 'mid', hue: { from: 'a2', offsets: [20, 38], directed: true } },
      a4: { role: 'mid', hue: { from: 'a3', offsets: [20, 30], directed: true } },
      t1: { role: 'bright', hue: { from: 'a1', offsets: [92, 146, 188, 236] } },
      t2: { role: 'bright', hue: { from: 't1', offsets: [34, 68, 126] } },
      t3: { role: 'mid', hue: { from: 't1', offsets: [72, 144, 180, 226] } },
      t4: { role: 'bright', hue: { from: 't1', offsets: [-34, -68] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'fade',
        variants: { flash: 0.6, linger: 0.4 },
        length: [48, 132],
        colors: (p) => [...path(p, AGE), p.nearBackground(), p.background],
      },
      trails: {
        style: 'pulse',
        length: [100, 230],
        colors: (p) => pulseColors(p, TRAILS),
      },
    }],
    refractory: 'flare-echo',
  },
  // Age loops along a hue walk; Trails fade in an offset hue.
  'loop-fade': {
    palette: {
      a1: { role: 'bright', hue: { offsets: [0], jitter: 36 } },
      a2: { role: 'mid', hue: { from: 'a1', offsets: [30, 40, 50], directed: true } },
      a3: { role: 'bright', hue: { from: 'a2', offsets: [30, 40, 50], directed: true } },
      a4: { role: 'mid', hue: { from: 'a3', offsets: [30, 40, 50, 90], directed: true } },
      t1: { role: 'bright', hue: { from: 'a1', offsets: [42, 92, 152, 210] } },
      t2: { role: 'mid', hue: { from: 't1', offsets: [20, 28], directed: true } },
      t3: { role: 'mid', hue: { from: 't2', offsets: [20, 28], directed: true } },
      t4: { role: 'mid', hue: { from: 't3', offsets: [20, 28], directed: true } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'flow',
        length: [88, 220],
        colors: (p) => path(p, AGE),
      },
      trails: {
        style: 'fade',
        variants: { flash: 0.7, linger: 0.3 },
        length: [140, 340],
        colors: (p) => [...path(p, TRAILS), p.nearBackground(), p.background],
      },
    }],
    refractory: 'loop-fade',
    lead: 'age',
  },
  // A quiet Age swell; vivid Trails burn in the longer cells stay dead.
  'burn-in': {
    palette: {
      a1: { role: 'subtle', hue: { offsets: [0], jitter: 30 } },
      a2: { role: 'subtle', hue: { from: 'a1', offsets: [10, 16, 22], directed: true } },
      a3: { role: 'subtle', hue: { from: 'a2', offsets: [10, 16, 22], directed: true } },
      a4: { role: 'subtle', hue: { from: 'a3', offsets: [10, 16, 22], directed: true } },
      t1: { role: 'mid', hue: { from: 'a1', offsets: [72, 118, 164, 210] } },
      t2: { role: 'mid', hue: { from: 't1', offsets: [18, 24], directed: true } },
      t3: { role: 'bright', hue: { from: 't2', offsets: [18, 24], directed: true } },
      t4: { role: 'bright', hue: { from: 't3', offsets: [18, 24], directed: true } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'shift',
        variants: { path: 1 },
        length: [140, 320],
        loop: 0.22,
        colors: (p) => [p.nearBackground(), ...path(p, AGE), p.nearBackground()],
      },
      trails: {
        style: 'rise',
        variants: { late: 0.5, early: 0.5 },
        length: [220, 620],
        colors: (p) => [p.background, ...path(p, TRAILS)],
      },
    }],
    refractory: 'burn-in',
    lead: 'trails',
  },
  // Both layers branch from one shared color, through its mid tone, in
  // opposite hue directions, either splitting from it or converging on it.
  divergence: {
    palette: {
      a1: { role: 'shared', hue: { offsets: [0], jitter: 24 } },
      a2: { role: 'mid', hue: { from: 'a1', offsets: [0], jitter: 8 } },
      a3: { blend: ['a2', 'a4'], t: 0.72 },
      a4: { role: 'bright', hue: { from: 'a1', offsets: [-80, -100, -130, -160] } },
      t1: { same: 'a1' },
      t2: { same: 'a2' },
      t3: { blend: ['t2', 't4'], t: 0.72 },
      t4: { role: 'bright', hue: { from: 't1', offsets: [80, 100, 130, 160] } },
    },
    forms: [
      {
        weight: 0.5,
        age: divergenceLayer(AGE, [130, 280], false),
        trails: divergenceLayer(TRAILS, [220, 520], false),
      },
      {
        weight: 0.5,
        age: divergenceLayer(AGE, [130, 280], true),
        trails: divergenceLayer(TRAILS, [220, 520], true),
      },
    ],
    refractory: 'divergence',
  },
  // Tonal ramps in opposite hues, each rising or falling, at one length.
  polarity: {
    palette: {
      a1: { role: 'deep', hue: { offsets: [0], jitter: 24 } },
      a2: { blend: ['a1', 'a4'], t: 1 / 3 },
      a3: { blend: ['a1', 'a4'], t: 2 / 3 },
      a4: { role: 'glow', hue: { from: 'a1', offsets: [28] } },
      t1: { role: 'deep', hue: { from: 'a1', offsets: [150, 180, 210] } },
      t2: { blend: ['t1', 't4'], t: 1 / 3 },
      t3: { blend: ['t1', 't4'], t: 2 / 3 },
      t4: { role: 'glow', hue: { from: 't1', offsets: [28] } },
    },
    forms: directionalForms(),
    refractory: 'polarity',
  },
  // Polarity with fire for Age and ice for Trails.
  heatmap: {
    palette: {
      a1: { role: 'deep', hue: { fixed: [[350, 359], [0, 10]] } },
      a2: { blend: ['a1', 'a4'], t: 1 / 3 },
      a3: { blend: ['a1', 'a4'], t: 2 / 3 },
      a4: { role: 'glow', hue: { fixed: [[18, 34]] } },
      t1: { role: 'deep', hue: { fixed: [[218, 244]] } },
      t2: { blend: ['t1', 't4'], t: 1 / 3 },
      t3: { blend: ['t1', 't4'], t: 2 / 3 },
      t4: { role: 'glow', hue: { fixed: [[186, 204]] } },
    },
    forms: directionalForms(),
    refractory: 'heatmap',
  },
  // Neon colors at alternating energies: both layers swim around closed
  // loops, or both drift along open paths.
  plasma: {
    palette: {
      a1: {
        role: 'neon-peak',
        hue: { offsets: [54, 78, 108, 138, 168, 192, 222, 252, 282, 306] },
      },
      a2: { role: 'neon-anchor', hue: { from: 'a1', offsets: [62, 76, 132, 206] } },
      a3: { role: 'neon-peak', hue: { from: 'a2', offsets: [76, 96, 120], directed: true } },
      a4: { role: 'neon-anchor', hue: { from: 'a3', offsets: [76, 96, 120], directed: true } },
      t1: { role: 'neon-peak', hue: { from: 'a1', offsets: [150, 176, 190, 214, 240] } },
      t2: { role: 'neon-anchor', hue: { from: 't1', offsets: [70, 96, 144, 188] } },
      t3: { role: 'neon-peak', hue: { from: 't2', offsets: [76, 96, 120], directed: true } },
      t4: { role: 'neon-anchor', hue: { from: 't3', offsets: [76, 96, 120], directed: true } },
    },
    forms: [
      {
        weight: 0.5,
        age: {
          style: 'flow',
          length: [96, 220],
          colors: (p) => path(p, AGE),
        },
        trails: {
          style: 'flow',
          length: [120, 300],
          colors: (p) => path(p, TRAILS),
        },
      },
      {
        weight: 0.5,
        age: {
          style: 'shift',
          variants: { path: 1 },
          length: [96, 220],
          colors: (p) => plasmaPath(p, AGE),
        },
        trails: {
          style: 'shift',
          variants: { path: 1 },
          length: [120, 300],
          colors: (p) => plasmaPath(p, TRAILS),
        },
      },
    ],
    refractory: 'plasma',
  },
  // One long streak travels through a grown pattern, then rests; Trails
  // flash and fade.
  scan: {
    palette: {
      a1: { role: 'bright', hue: { offsets: [0], jitter: 28 } },
      a2: { role: 'bright', hue: { from: 'a1', offsets: [32, 56, 88], directed: true } },
      a3: { role: 'mid', hue: { from: 'a2', offsets: [28], directed: true } },
      a4: { role: 'mid', hue: { from: 'a3', offsets: [20], directed: true } },
      t1: { role: 'bright', hue: { from: 'a1', offsets: [120, 180, 240] } },
      t2: { role: 'mid', hue: { from: 't1', offsets: [28], directed: true } },
      t3: { role: 'mid', hue: { from: 't2', offsets: [20], directed: true } },
      t4: { role: 'mid', hue: { from: 't3', offsets: [20], directed: true } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'streak',
        variants: { single: 1 },
        length: [260, 600],
        colors: (p) => path(p, AGE),
      },
      trails: {
        style: 'fade',
        variants: { flash: 1 },
        length: [100, 220],
        colors: (p) => [...path(p, TRAILS), p.nearBackground(), p.background],
      },
    }],
    refractory: 'flare-echo',
    lead: 'age',
  },
  // Thin, hard birth-time lines repeat across a grown pattern, like contour
  // lines on a map; Trails linger and fade. The lines take two colors, so
  // Age keeps two spares.
  contour: {
    palette: {
      a1: { role: 'bright', hue: { offsets: [0], jitter: 28 } },
      a2: { role: 'bright', hue: { from: 'a1', offsets: [40, 80, 140] } },
      a3: { role: 'mid', hue: { from: 'a1', offsets: [-40, -80] } },
      a4: { role: 'mid', hue: { from: 'a2', offsets: [40, 80] } },
      t1: { role: 'mid', hue: { from: 'a1', offsets: [150, 180, 210] } },
      t2: { role: 'mid', hue: { from: 't1', offsets: [30], directed: true } },
      t3: { role: 'mid', hue: { from: 't2', offsets: [24], directed: true } },
      t4: { role: 'mid', hue: { from: 't3', offsets: [24], directed: true } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'streak',
        variants: { single: 1 },
        crisp: 1,
        length: [40, 120],
        colors: (p) => [p.a1, p.a2],
      },
      trails: {
        style: 'fade',
        variants: { linger: 1 },
        length: [120, 260],
        colors: (p) => [...path(p, TRAILS), p.nearBackground(), p.background],
      },
    }],
    refractory: 'rise-fall',
    lead: 'age',
  },
  // Only the growth front and a halo behind it glow, peaking at a3; Trails
  // fade from the halo's peak.
  wake: {
    palette: {
      a1: { role: 'mid', hue: { from: 'a2', offsets: [20, 30], directed: true } },
      a2: { role: 'mid', hue: { from: 'a3', offsets: [20, 30], directed: true } },
      a3: { role: 'bright', hue: { offsets: [0], jitter: 30 } },
      a4: { role: 'mid', hue: { from: 'a3', offsets: [-20, -30], directed: true } },
      t1: { same: 'a3' },
      t2: { role: 'mid', hue: { from: 't1', offsets: [40, 80, 120] } },
      t3: { role: 'mid', hue: { from: 't2', offsets: [30, 50], directed: true } },
      t4: { role: 'mid', hue: { from: 't3', offsets: [20, 30], directed: true } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'ring',
        length: [140, 320],
        colors: (p) => {
          const rest = p.nearBackground();

          return [rest, ...path(p, AGE), rest];
        },
      },
      trails: {
        style: 'fade',
        variants: { flash: 0.6, linger: 0.4 },
        length: [140, 300],
        colors: (p) => [...path(p, TRAILS), p.nearBackground(), p.background],
      },
    }],
    refractory: 'rise-fall',
    lead: 'age',
  },
  // Cells flash at birth; a ghost of them reappears a while after they die.
  afterimage: {
    palette: {
      a1: { role: 'bright', hue: { offsets: [0], jitter: 28 } },
      a2: { role: 'bright', hue: { from: 'a1', offsets: [24, 40], directed: true } },
      a3: { role: 'mid', hue: { from: 'a2', offsets: [20], directed: true } },
      a4: { role: 'mid', hue: { from: 'a3', offsets: [20], directed: true } },
      t1: { role: 'bright', hue: { from: 'a1', offsets: [120, 160, 200, 240] } },
      t2: { role: 'mid', hue: { from: 't1', offsets: [30], directed: true } },
      t3: { role: 'mid', hue: { from: 't2', offsets: [20], directed: true } },
      t4: { role: 'mid', hue: { from: 't3', offsets: [20], directed: true } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'fade',
        variants: { flash: 1 },
        length: [60, 160],
        colors: (p) => [...path(p, AGE), p.nearBackground(), p.background],
      },
      trails: {
        style: 'ring',
        variants: { far: 1 },
        length: [120, 260],
        colors: (p) => [p.background, ...path(p, TRAILS), p.background],
      },
    }],
    refractory: 'flare-echo',
    lead: 'trails',
  },
  // Stepped, poster-like bands: a crisp Age rise and a crisp Trails shift
  // from its peak.
  terrace: {
    palette: {
      a1: { role: 'mid', hue: { from: 'a2', offsets: [14, 20], directed: true } },
      a2: { role: 'mid', hue: { from: 'a3', offsets: [14, 20], directed: true } },
      a3: { role: 'bright', hue: { from: 'a4', offsets: [14, 20], directed: true } },
      a4: { role: 'bright', hue: { offsets: [0], jitter: 30 } },
      t1: { same: 'a4' },
      t2: { role: 'bright', hue: { from: 't1', offsets: [60, 100, 140] } },
      t3: { role: 'mid', hue: { from: 't2', offsets: [30, 40], directed: true } },
      t4: { role: 'mid', hue: { from: 't3', offsets: [30, 40], directed: true } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'rise',
        crisp: 1,
        length: [150, 300],
        colors: (p) => [p.nearBackground(), ...path(p, AGE)],
      },
      trails: {
        style: 'shift',
        variants: { path: 1 },
        crisp: 1,
        length: [130, 320],
        colors: (p) => path(p, TRAILS),
      },
    }],
    refractory: 'rise-fall',
  },
  // Both layers loop through neighbouring hues at lengths that do not divide
  // evenly, so they drift in and out of step.
  tide: {
    palette: {
      a1: { role: 'bright', hue: { offsets: [0], jitter: 36 } },
      a2: { role: 'bright', hue: { from: 'a1', offsets: [25, 35, 45], directed: true } },
      a3: { role: 'bright', hue: { from: 'a2', offsets: [25, 35, 45], directed: true } },
      a4: { role: 'bright', hue: { from: 'a3', offsets: [25, 35, 45], directed: true } },
      t1: { role: 'bright', hue: { from: 'a1', offsets: [30, 45, 60, -30, -45, -60] } },
      t2: { role: 'bright', hue: { from: 't1', offsets: [25, 35, 45], directed: true } },
      t3: { role: 'bright', hue: { from: 't2', offsets: [25, 35, 45], directed: true } },
      t4: { role: 'bright', hue: { from: 't3', offsets: [25, 35, 45], directed: true } },
    },
    forms: [{
      weight: 1,
      trailsLengthRatio: [1.3, 1.7],
      age: {
        style: 'flow',
        length: [120, 240],
        colors: (p) => path(p, AGE),
      },
      trails: {
        style: 'flow',
        length: [160, 400],
        colors: (p) => path(p, TRAILS),
      },
    }],
    refractory: 'loop-fade',
  },
  // A burn-out in the palette's hue: Age glows, deepens to a dark shade, and
  // fades; Trails smoulder from that shade to an ash of the same hue. On a
  // warm hue it reads as fire. The dark shade is shared, so rerolling either
  // layer keeps the two burning the same color.
  ember: {
    palette: {
      a1: { role: 'glow', hue: { from: 'a4', offsets: [24, 36, 48] } },
      a2: { blend: ['a1', 'a4'], t: 1 / 3 },
      a3: { blend: ['a1', 'a4'], t: 2 / 3 },
      a4: { role: 'deep', hue: { offsets: [0], jitter: 30 } },
      t1: { same: 'a4' },
      t2: { role: 'subtle', hue: { from: 't1', offsets: [8, -8] } },
      t3: { blend: ['t2', 't4'], t: 0.5 },
      t4: { role: 'ash', hue: { from: 't1', offsets: [0, 16, -16] } },
    },
    forms: [{
      weight: 1,
      age: {
        style: 'fade',
        length: [80, 200],
        colors: (p) => [...path(p, AGE), p.nearBackground(), p.background],
      },
      trails: {
        style: 'shift',
        variants: { path: 1 },
        length: [200, 480],
        colors: (p) => [...path(p, TRAILS), p.nearBackground()],
      },
    }],
    refractory: 'flare-echo',
  },
};

// A layer's swatches in order.
function path(palette: PaletteColors, ids: LayerSwatchIds) {
  return ids.map((id) => palette[id]);
}

// Pulse accents: the layer's four swatches, then the first again for longer
// sweeps and more bands.
function pulseColors(palette: PaletteColors, ids: LayerSwatchIds) {
  const colors = path(palette, ids);

  return Array.from(
    { length: randomInteger(4, 6) },
    (_, index) => colors[index % colors.length],
  );
}

// An open neon path alternating energies, in one of a few orders.
function plasmaPath(palette: PaletteColors, ids: LayerSwatchIds) {
  const order = choose([
    [0, 1, 2, 3],
    [0, 3, 2, 1],
    [1, 0, 3, 2],
    [2, 1, 0, 3],
  ]);

  return order.map((index) => palette[ids[index]]);
}

// From the shared color through its mid tone and a step toward the branch to
// the branch color; converging runs the other way.
function divergenceLayer(
  ids: LayerSwatchIds,
  length: LengthRange,
  converge: boolean,
): VisualRecipeLayer {
  return {
    style: 'shift',
    variants: { path: 1 },
    length,
    colors: (p) => {
      const colors = path(p, ids);

      return converge ? colors.reverse() : colors;
    },
  };
}

// Polarity and Heatmap: each layer's ramp rises or falls, four ways, and both
// layers share one length.
function directionalForms(): VisualRecipeForm[] {
  const ramp = (ids: LayerSwatchIds, rising: boolean) => (
    (p: PaletteColors) => {
      const colors = path(p, ids);

      return rising ? colors : colors.reverse();
    }
  );
  const form = (ageRises: boolean, trailsRise: boolean): VisualRecipeForm => ({
    weight: 0.25,
    sharedLength: POLARITY_LENGTH,
    age: { style: 'shift', variants: { path: 1 }, colors: ramp(AGE, ageRises) },
    trails: { style: 'shift', variants: { path: 1 }, colors: ramp(TRAILS, trailsRise) },
  });

  return [form(true, true), form(false, false), form(true, false), form(false, true)];
}

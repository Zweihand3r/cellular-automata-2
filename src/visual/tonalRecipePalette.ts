import type { VisualFamilyStrategyId } from '../constants/visualPresets';
import {
  getRelativeLuminance,
  mixHexColors,
  parseHexColor,
} from '../utilities/colorUtils';
import { clamp, lerp } from '../utilities/numberUtils';
import { randomFloat } from '../utilities/randomUtils';
import type {
  LayerPalette,
  PaletteRole,
  SwatchId,
  VisualPalette,
} from './visualRecipePalette';
import { VISUAL_RECIPES } from './visualRecipes';

// A recipe's swatches as grey values for lineage tonal looks: lineage colors
// tint the gradient, so it only needs to say how bright each phase is. Each
// swatch's role sets roughly how far it sits from the background toward the
// foreground (glows near the foreground, deep shades near the background);
// a layer's own swatches stay apart, so recipes whose swatches differ only in
// hue still read as distinct values. Copies and steps between swatches follow
// the recipe as usual.
const ROLE_VALUES: Record<PaletteRole, number> = {
  glow: 0.95,
  'neon-peak': 0.92,
  bright: 0.88,
  'neon-anchor': 0.7,
  mid: 0.64,
  shared: 0.55,
  subtle: 0.42,
  ash: 0.34,
  deep: 0.24,
};
const VALUE_JITTER = 0.05;
const MIN_VALUE = 0.15;
const MIN_VALUE_GAP = 0.1;
const LAYER_SWATCH_IDS = {
  age: ['a1', 'a2', 'a3', 'a4'],
  trails: ['t1', 't2', 't3', 't4'],
} as const satisfies Record<keyof VisualPalette, readonly SwatchId[]>;

export function getTonalForegroundColor(backgroundColor: string) {
  return getRelativeLuminance(parseHexColor(backgroundColor)) > 0.35
    ? '#000000'
    : '#ffffff';
}

export function createTonalRecipePalette(
  strategy: VisualFamilyStrategyId,
  backgroundColor: string,
): VisualPalette {
  const spec = VISUAL_RECIPES[strategy].palette;
  const values: Partial<Record<SwatchId, number>> = {};

  for (const ids of Object.values(LAYER_SWATCH_IDS)) {
    const placed: number[] = [];

    for (const id of ids) {
      const swatch = spec[id];

      if ('role' in swatch) {
        const value = separateValue(
          clamp(
            ROLE_VALUES[swatch.role] + randomFloat(-VALUE_JITTER, VALUE_JITTER),
            MIN_VALUE,
            1,
          ),
          placed,
        );

        values[id] = value;
        placed.push(value);
      }
    }
  }

  // Copies of the other layer's swatch and steps between swatches, once what
  // they come from has a value.
  for (let pass = 0; pass < 4; pass += 1) {
    for (const id of [...LAYER_SWATCH_IDS.age, ...LAYER_SWATCH_IDS.trails]) {
      const swatch = spec[id];

      if (values[id] !== undefined) {
        continue;
      }

      if ('same' in swatch && values[swatch.same] !== undefined) {
        values[id] = values[swatch.same];
      } else if ('blend' in swatch) {
        const [from, to] = swatch.blend.map((source) => values[source]);

        if (from !== undefined && to !== undefined) {
          values[id] = lerp(from, to, swatch.t);
        }
      }
    }
  }

  const foreground = getTonalForegroundColor(backgroundColor);
  const layerPalette = (ids: readonly SwatchId[]): LayerPalette => ids.map(
    (id) => ({
      color: mixHexColors(backgroundColor, foreground, values[id] ?? 0.6),
      hue: 0,
    }),
  );

  return {
    age: layerPalette(LAYER_SWATCH_IDS.age),
    trails: layerPalette(LAYER_SWATCH_IDS.trails),
  };
}

// Moves a value away from the layer's values within the gap, toward the side
// with room.
function separateValue(value: number, placed: readonly number[]) {
  let next = value;

  for (let attempt = 0; attempt < placed.length * 2; attempt += 1) {
    const conflict = placed.find(
      (other) => Math.abs(other - next) < MIN_VALUE_GAP,
    );

    if (conflict === undefined) {
      return next;
    }

    const upward = conflict + MIN_VALUE_GAP;
    const downward = conflict - MIN_VALUE_GAP;

    next = (next >= conflict && upward <= 1) || downward < MIN_VALUE
      ? Math.min(1, upward)
      : downward;
  }

  return next;
}

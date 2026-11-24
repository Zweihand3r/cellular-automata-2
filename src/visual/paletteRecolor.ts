import type { AgeGradientStop } from '../constants/visualPresets';
import {
  getColorDistance,
  hslToHex,
  parseHexColor,
  rgbToHex,
  rgbToHsl,
} from '../utilities/colorUtils';
import { areGradientStopsEqual } from '../utilities/gradientUtils';
import { clamp } from '../utilities/numberUtils';
import type { VisualFamilyLayer } from './visualFamilyColorGenerator';
import {
  getPaletteColors,
  PALETTE_SIZE,
  type VisualPalette,
} from './visualRecipePalette';

// Editing a swatch recolors gradients in place: its layer's and Refractory's,
// which draws from both layers. Each stop belongs to the swatch it is nearest;
// the edited swatch's stops move by the same hue, saturation, and lightness
// change, keeping positions, timing, and every other stop. Stops nearer the
// background than to any swatch stay. The other layer keeps its colors, even
// where a roll started it from the edited swatch.
export type PaletteGradients = {
  age: AgeGradientStop[];
  refractory: AgeGradientStop[];
  trails: AgeGradientStop[];
};

export type PaletteEdit = {
  gradients: PaletteGradients;
  palette: VisualPalette;
};

export type SwatchSlot = {
  layer: VisualFamilyLayer;
  index: number;
};

function recolorStopsForSwatch(
  stops: readonly AgeGradientStop[],
  swatches: readonly string[],
  index: number,
  nextColor: string,
  backgroundColor: string,
): AgeGradientStop[] {
  const previous = swatches[index];

  if (!previous) {
    return stops.map((stop) => ({ ...stop }));
  }

  const anchors = swatches.map((color) => parseHexColor(color));
  const background = parseHexColor(backgroundColor);
  const from = rgbToHsl(parseHexColor(previous));
  const to = rgbToHsl(parseHexColor(nextColor));
  const hueShift = ((((to.hue - from.hue) % 360) + 540) % 360) - 180;
  const exactColor = rgbToHex(parseHexColor(nextColor));

  return stops.map((stop) => {
    if (stop.color.toLowerCase() === previous.toLowerCase()) {
      return { ...stop, color: exactColor };
    }

    const rgb = parseHexColor(stop.color);
    let nearestIndex = 0;
    let nearestDistance = Infinity;

    anchors.forEach((anchor, anchorIndex) => {
      const distance = getColorDistance(rgb, anchor);

      if (distance < nearestDistance) {
        nearestIndex = anchorIndex;
        nearestDistance = distance;
      }
    });

    if (
      nearestIndex !== index
      || getColorDistance(rgb, background) < nearestDistance
    ) {
      return { ...stop };
    }

    const hsl = rgbToHsl(rgb);

    return {
      ...stop,
      color: hslToHex(
        hsl.hue + hueShift,
        clamp(hsl.saturation + to.saturation - from.saturation, 0, 100),
        clamp(hsl.lightness + to.lightness - from.lightness, 0, 100),
      ),
    };
  });
}

// A color picker reports every step of a drag, so an edit session measures
// each step from where the edit began: dragging back restores the original
// colors exactly. A session continues while the same swatch is edited and the
// gradients are still the ones it last produced.
export function createPaletteEditor() {
  let session: {
    base: PaletteEdit;
    produced: PaletteGradients;
    slot: SwatchSlot;
  } | null = null;

  return {
    apply({
      backgroundColor,
      color,
      gradients,
      palette,
      slot,
    }: PaletteEdit & {
      backgroundColor: string;
      color: string;
      slot: SwatchSlot;
    }): PaletteEdit {
      const base = session
        && session.slot.layer === slot.layer
        && session.slot.index === slot.index
        && sameGradients(session.produced, gradients)
        ? session.base
        : { gradients, palette };
      const recolorLayer = (layer: VisualFamilyLayer) => (
        layer === slot.layer
          ? recolorStopsForSwatch(
              base.gradients[layer],
              getPaletteColors(base.palette[layer]),
              slot.index,
              color,
              backgroundColor,
            )
          : base.gradients[layer]
      );
      const produced: PaletteGradients = {
        age: recolorLayer('age'),
        refractory: recolorStopsForSwatch(
          base.gradients.refractory,
          [
            ...getPaletteColors(base.palette.age),
            ...getPaletteColors(base.palette.trails),
          ],
          (slot.layer === 'age' ? 0 : PALETTE_SIZE) + slot.index,
          color,
          backgroundColor,
        ),
        trails: recolorLayer('trails'),
      };
      const exactColor = rgbToHex(parseHexColor(color));

      session = { base, produced, slot };

      return {
        gradients: produced,
        palette: {
          ...base.palette,
          [slot.layer]: base.palette[slot.layer].map((swatch, index) => (
            index === slot.index
              ? {
                  color: exactColor,
                  hue: rgbToHsl(parseHexColor(exactColor)).hue,
                }
              : swatch
          )),
        },
      };
    },
  };
}

function sameGradients(left: PaletteGradients, right: PaletteGradients) {
  return areGradientStopsEqual(left.age, right.age)
    && areGradientStopsEqual(left.refractory, right.refractory)
    && areGradientStopsEqual(left.trails, right.trails);
}

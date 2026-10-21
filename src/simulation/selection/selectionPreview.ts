import { CELL_STATE_ALIVE_BYTE } from '../cellState';
import type { GridStateRegion } from './gridSelection';
import type { RgbColor } from '../../utilities/colorUtils';

export function createSelectionPreviewPixels(
  capture: GridStateRegion,
  livingColor: RgbColor,
  refractoryColor: RgbColor,
) {
  const { width, height } = capture.bounds;
  const pixels = new Uint8ClampedArray(width * height * 4);
  let livingCells = 0;
  let refractoryCells = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      // Readback is bottom-up; the panel preview uses top-down canvas pixels.
      const state = capture.data[((height - 1 - y) * width + x) * 4];
      const target = (y * width + x) * 4;
      const living = state === CELL_STATE_ALIVE_BYTE;

      if (state === 0) {
        continue;
      }

      const color = living ? livingColor : refractoryColor;
      pixels[target] = color.red;
      pixels[target + 1] = color.green;
      pixels[target + 2] = color.blue;
      pixels[target + 3] = 255;
      livingCells += living ? 1 : 0;
      refractoryCells += living ? 0 : 1;
    }
  }

  return { pixels, livingCells, refractoryCells };
}

export type SelectionPreviewData = ReturnType<typeof createSelectionPreviewPixels>;

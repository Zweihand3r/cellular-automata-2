import type { AgeGradientStop } from '../constants/visualPresets';
import {
  createAscendingGradientStops,
  createJitteredPositions,
  stopsFromColors,
} from '../utilities/gradientUtils';

// Where a layer style's colors sit along a cell's phase (its age for Age, the
// time since death for Trails). Colors arrive already chosen and ordered;
// these functions only place them.

// Rise, Fade, Ring, Shift, and a single Streak: the colors change across
// [start, end] of the phase, holding the first color before the window and the
// last after it. Ease above 1 bunches the stops toward the window's start.
export function placeColorsInWindow(
  colors: readonly string[],
  start: number,
  end: number,
  ease = 1,
): AgeGradientStop[] {
  const lastIndex = Math.max(1, colors.length - 1);
  const placed = colors.map((color, index) => ({
    color,
    position: start + (end - start) * (index / lastIndex) ** ease,
  }));

  return createAscendingGradientStops([
    ...(start > 0 ? [{ color: colors[0], position: 0 }] : []),
    ...placed,
    ...(end < 100 ? [{ color: colors[colors.length - 1], position: 100 }] : []),
  ]);
}

// Pulse: windows of color with the background between them, spread unevenly
// over the whole cycle. One window of several colors sweeps; several windows
// band.
export function createSpreadWindowStops(
  windows: readonly (readonly string[])[],
  background: string,
): AgeGradientStop[] {
  const colors = [
    background,
    ...windows.flatMap((window) => [...window, background]),
  ];

  // The jitter is capped so positions keep their order.
  return createAscendingGradientStops(
    stopsFromColors(colors, createJitteredPositions(colors.length, 50)),
  );
}

// Streak train: narrow windows close together at the start of the cycle, one
// color each, then the background for the rest.
export function createTrainStops(
  colors: readonly string[],
  background: string,
  width: number,
  gap: number,
): AgeGradientStop[] {
  return createAscendingGradientStops([
    ...colors.flatMap((color, index) => {
      const start = index * (width + gap);

      return [
        { color: background, position: start },
        { color, position: start + width / 2 },
        { color: background, position: start + width },
      ];
    }),
    { color: background, position: 100 },
  ]);
}

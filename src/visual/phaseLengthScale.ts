import { RANDOMIZER_CONFIG } from '../constants/randomizerConfig';
import { MAX_PHASE_LENGTH_STEPS } from '../constants/visualPresets';
import type { GridMetrics } from '../simulation/engine/engineTypes';
import type { RandomSource } from '../utilities/randomUtils';

type PhaseLengths = {
  ageLength: number;
  trailLength: number;
};

// Rolled and preset age and trail lengths are tuned for a reference grid.
// Growth fronts and moving shapes cover a fixed number of cells per step, so a
// larger grid needs proportionally longer lengths for bands of the same
// on-screen size. Grids at or below the reference stay unscaled.
export function getPhaseLengthScale(
  { columns, rows }: Pick<GridMetrics, 'columns' | 'rows'>,
) {
  const { referenceGridSize } = RANDOMIZER_CONFIG['2d'].visual.phaseLengthScale;

  return Math.max(
    1,
    Math.sqrt(Math.max(1, columns) * Math.max(1, rows)) / referenceGridSize,
  );
}

// Rolls usually use the grid's full scale; some draw a smaller one
// (log-uniform down to unscaled) for finer detail. Presets and startup looks
// always use the full scale, so they look the same every time.
export function rollPhaseLengthScale(
  gridMetrics: Pick<GridMetrics, 'columns' | 'rows'>,
  random: RandomSource = Math.random,
) {
  const { finerChance } = RANDOMIZER_CONFIG['2d'].visual.phaseLengthScale;
  const gridScale = getPhaseLengthScale(gridMetrics);

  if (gridScale === 1 || random() >= finerChance) {
    return gridScale;
  }

  return gridScale ** random();
}

export function scalePhaseLength(length: number, scale: number) {
  return Math.min(
    MAX_PHASE_LENGTH_STEPS,
    Math.max(1, Math.round(length * scale)),
  );
}

export function scalePhaseLengths<T extends PhaseLengths>(
  visual: T,
  scale: number,
): T {
  return scale === 1
    ? visual
    : {
        ...visual,
        ageLength: scalePhaseLength(visual.ageLength, scale),
        trailLength: scalePhaseLength(visual.trailLength, scale),
      };
}

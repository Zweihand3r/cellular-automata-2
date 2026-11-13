import { RANDOMIZER_CONFIG } from '../constants/randomizerConfig';
import { MAX_PHASE_LENGTH_STEPS } from '../constants/visualPresets';
import type { GridMetrics } from '../simulation/engine/engineTypes';
import type { RandomSource } from '../utilities/randomUtils';

type PhaseLengths = {
  ageLength: number;
  trailLength: number;
};

// Rolled age and trail lengths are tuned for a reference grid. Growth fronts
// and moving shapes cover a fixed number of cells per step, so a larger grid
// needs proportionally longer lengths for bands of the same on-screen size.
// Most rolls use that full scale; some draw a smaller one (log-uniform down to
// unscaled) for finer detail. Grids at or below the reference stay unscaled.
export function rollPhaseLengthScale(
  { columns, rows }: Pick<GridMetrics, 'columns' | 'rows'>,
  random: RandomSource = Math.random,
) {
  const { finerChance, referenceGridSize } =
    RANDOMIZER_CONFIG['2d'].visual.phaseLengthScale;
  const gridScale = Math.max(
    1,
    Math.sqrt(Math.max(1, columns) * Math.max(1, rows)) / referenceGridSize,
  );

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

import { lerp } from '../../../utilities/numberUtils';
import { randomFromSeed } from '../seedRandom';
import type { SeedCellContext } from '../seedTypes';
import { minGridSide, numberParameter, numberValue } from './seedPatternMath';
import type { SeedPatternModule } from './seedPatternModule';

export const noisePattern: SeedPatternModule = {
  definition: {
    id: 'noise',
    name: 'Noise',
    description: 'Seeded noise ranging from independent cells to broad clusters.',
    stochastic: true,
    getParameters: (grid) => [
      numberParameter('density', 'Density', 34, 1, 99, 1, '%'),
      numberParameter('scale', 'Scale', 1, 1, Math.max(1, Math.floor(minGridSide(grid) / 2))),
    ],
  },
  evaluateCell: evaluateNoise,
  evaluateLineageSlot: evaluateNoiseLineageSlot,
};

function evaluateNoise({ centeredX, centeredY, parameters, seedValue }: SeedCellContext) {
  const density = numberValue(parameters, 'density') / 100;
  const scale = Math.max(1, numberValue(parameters, 'scale'));
  const value = smoothNoise(seedValue, centeredX / scale, centeredY / scale);

  return value < density;
}

function evaluateNoiseLineageSlot(
  { centeredX, centeredY, parameters, seedValue }: SeedCellContext,
  lineageCount: number,
) {
  const scale = Math.max(1, numberValue(parameters, 'scale'));
  const value = scale === 1
    ? randomFromSeed(seedValue, centeredX, centeredY, 1)
    : smoothNoise(seedValue, centeredX / scale, centeredY / scale, 1);

  return Math.min(lineageCount - 1, Math.floor(value * lineageCount));
}

function smoothNoise(seedValue: string, x: number, y: number, salt = 0) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = fade(x - x0);
  const ty = fade(y - y0);
  const top = lerp(
    randomFromSeed(seedValue, x0, y0, salt),
    randomFromSeed(seedValue, x0 + 1, y0, salt),
    tx,
  );
  const bottom = lerp(
    randomFromSeed(seedValue, x0, y0 + 1, salt),
    randomFromSeed(seedValue, x0 + 1, y0 + 1, salt),
    tx,
  );

  return lerp(top, bottom, ty);
}

function fade(value: number) {
  return value * value * (3 - 2 * value);
}

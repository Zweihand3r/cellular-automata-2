import type { SeedCellContext } from '../seedTypes';
import { minGridSide, modulo, numberParameter, numberValue } from './seedPatternMath';
import { fractalSeedNoise } from './seedNoise';
import type { SeedPatternModule } from './seedPatternModule';

const CONTOUR_SALT = 200;

// Contour lines of smooth noise from the seed value, like a topographic map:
// Levels cuts the noise into that many bands, and Width fills that share of
// each band from its lower edge, so low widths draw thin lines and widths
// near half draw filled, meandering bands. Scale is the size of the noise's
// features in cells. The noise stays near the middle of its range, so fewer
// lines than Levels show.
export const contoursPattern: SeedPatternModule = {
  definition: {
    id: 'contours',
    name: 'Contours',
    description: 'Contour lines of smooth noise, like a topographic map, or filled bands between them.',
    stochastic: true,
    getParameters: (grid) => {
      const side = minGridSide(grid);

      return [
        numberParameter('scale', 'Scale', Math.max(4, side * 0.4), 4, Math.max(4, side), 1, 'cells'),
        numberParameter('levels', 'Levels', 8, 2, 24),
        numberParameter('width', 'Width', 12, 1, 90, 1, '%'),
      ];
    },
  },
  evaluateCell: (context) =>
    modulo(contourLevel(context), 1) < numberValue(context.parameters, 'width') / 100,
  // Each band between two contour lines is its own lineage.
  evaluateLineageSlot: (context, lineageCount) =>
    modulo(Math.floor(contourLevel(context)), lineageCount),
};

function contourLevel({ centeredX, centeredY, parameters, seedValue }: SeedCellContext) {
  const scale = Math.max(1, numberValue(parameters, 'scale'));

  return fractalSeedNoise(seedValue, centeredX / scale, centeredY / scale, CONTOUR_SALT)
    * numberValue(parameters, 'levels');
}

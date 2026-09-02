import {
  createGradientDistributionPositions,
  type GradientDistributionPresetId,
} from '../constants/visualPresets';
import { stopsFromColors } from '../utilities/gradientUtils';
import { choose } from '../utilities/randomUtils';

export function createGradientStopsWithRandomDistribution(
  colors: string[],
  distributionOptions: readonly GradientDistributionPresetId[],
) {
  return stopsFromColors(
    colors,
    createGradientDistributionPositions(
      colors.length,
      choose(distributionOptions),
    ),
  );
}

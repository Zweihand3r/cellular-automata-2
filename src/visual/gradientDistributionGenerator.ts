import {
  createGradientDistributionPositions,
  type GradientDistributionPresetId,
} from '../constants/visualPresets';
import { stopsFromColors } from '../utilities/gradientUtils';
import {
  choose,
  pickWeighted,
  type WeightedOption,
} from '../utilities/randomUtils';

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

export function createGradientStopsWithWeightedDistribution(
  colors: string[],
  distributionOptions: readonly WeightedOption<
    GradientDistributionPresetId
  >[],
) {
  return stopsFromColors(
    colors,
    createGradientDistributionPositions(
      colors.length,
      pickWeighted(distributionOptions),
    ),
  );
}

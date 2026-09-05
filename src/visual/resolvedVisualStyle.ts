import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import type { VisualLayerId } from '../constants/visualLayers';
import { collectReusableGradientColors } from './gradientColorReuse';

export type ResolvedVisualLayerColors = Record<VisualLayerId, string[]>;

export type ResolvedVisualStyle = {
  layerColors: ResolvedVisualLayerColors;
  strategy: VisualFamilyStrategyId;
};

export type ResolvedVisualStyleSource = {
  ageGradientStops: readonly AgeGradientStop[];
  backgroundColor: string;
  refractoryGradientStops: readonly AgeGradientStop[];
  strategy: VisualFamilyStrategyId;
  trailGradientStops: readonly AgeGradientStop[];
};

export function captureResolvedVisualStyle({
  ageGradientStops,
  backgroundColor,
  refractoryGradientStops,
  strategy,
  trailGradientStops,
}: ResolvedVisualStyleSource): ResolvedVisualStyle {
  return {
    layerColors: {
      age: collectReusableGradientColors(
        ageGradientStops,
        [backgroundColor],
      ),
      refractory: collectReusableGradientColors(
        refractoryGradientStops,
        [backgroundColor],
      ),
      trails: collectReusableGradientColors(
        trailGradientStops,
        [backgroundColor],
      ),
    },
    strategy,
  };
}

export function updateResolvedVisualLayerColors(
  resolution: ResolvedVisualStyle,
  layer: VisualLayerId,
  gradientStops: readonly AgeGradientStop[],
  backgroundColor: string,
): ResolvedVisualStyle {
  return {
    ...resolution,
    layerColors: {
      ...resolution.layerColors,
      [layer]: collectReusableGradientColors(
        gradientStops,
        [backgroundColor],
      ),
    },
  };
}

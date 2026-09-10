import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import type { VisualLayerId } from '../constants/visualLayers';
import { collectReusableGradientColors } from './gradientColorReuse';

export type VisualGenerationLayerColors = Record<VisualLayerId, string[]>;

export type VisualGenerationContext = {
  familyStrategy: VisualFamilyStrategyId;
  layerColors: VisualGenerationLayerColors;
};

export type VisualGenerationContextColorSource = {
  ageGradientStops: readonly AgeGradientStop[];
  backgroundColor: string;
  refractoryGradientStops: readonly AgeGradientStop[];
  trailGradientStops: readonly AgeGradientStop[];
};

export type VisualGenerationContextSource =
  & VisualGenerationContextColorSource
  & { familyStrategy: VisualFamilyStrategyId };

export function captureVisualGenerationContext({
  ageGradientStops,
  backgroundColor,
  familyStrategy,
  refractoryGradientStops,
  trailGradientStops,
}: VisualGenerationContextSource): VisualGenerationContext {
  return {
    familyStrategy,
    layerColors: collectLayerColors({
      ageGradientStops,
      backgroundColor,
      refractoryGradientStops,
      trailGradientStops,
    }),
  };
}

export function rebaseVisualGenerationContextColors(
  generationContext: VisualGenerationContext,
  source: VisualGenerationContextColorSource,
): VisualGenerationContext {
  return {
    ...generationContext,
    layerColors: collectLayerColors(source),
  };
}

export function updateVisualGenerationLayerColors(
  generationContext: VisualGenerationContext,
  layer: VisualLayerId,
  gradientStops: readonly AgeGradientStop[],
  backgroundColor: string,
): VisualGenerationContext {
  return {
    ...generationContext,
    layerColors: {
      ...generationContext.layerColors,
      [layer]: collectReusableGradientColors(
        gradientStops,
        [backgroundColor],
      ),
    },
  };
}

function collectLayerColors({
  ageGradientStops,
  backgroundColor,
  refractoryGradientStops,
  trailGradientStops,
}: VisualGenerationContextColorSource): VisualGenerationLayerColors {
  return {
    age: collectReusableGradientColors(ageGradientStops, [backgroundColor]),
    refractory: collectReusableGradientColors(
      refractoryGradientStops,
      [backgroundColor],
    ),
    trails: collectReusableGradientColors(
      trailGradientStops,
      [backgroundColor],
    ),
  };
}

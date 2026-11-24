import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import type { VisualLayerId } from '../constants/visualLayers';
import { collectReusableGradientColors } from './gradientColorReuse';
import { deriveRecipePaletteFor } from './visualRecipeGenerator';
import type { RecipePalette } from './visualRecipePalette';

export type VisualGenerationLayerColors = Record<VisualLayerId, string[]>;

export type VisualGenerationContext = {
  familyStrategy: VisualFamilyStrategyId;
  layerColors: VisualGenerationLayerColors;
  // The style's palette anchors: what full rolls and Active visual style
  // rerolls drew, or rebuilt from the gradients for presets, startup looks,
  // and snapshots.
  palette: RecipePalette;
};

export type VisualGenerationContextColorSource = {
  ageGradientStops: readonly AgeGradientStop[];
  backgroundColor: string;
  refractoryGradientStops: readonly AgeGradientStop[];
  trailGradientStops: readonly AgeGradientStop[];
};

export type VisualGenerationContextSource =
  & VisualGenerationContextColorSource
  & {
    familyStrategy: VisualFamilyStrategyId;
    // Omitted: rebuilt from the gradients.
    palette?: RecipePalette;
  };

export function captureVisualGenerationContext({
  ageGradientStops,
  backgroundColor,
  familyStrategy,
  palette,
  refractoryGradientStops,
  trailGradientStops,
}: VisualGenerationContextSource): VisualGenerationContext {
  const layerColors = collectLayerColors({
    ageGradientStops,
    backgroundColor,
    refractoryGradientStops,
    trailGradientStops,
  });

  return {
    familyStrategy,
    layerColors,
    palette: palette ?? deriveRecipePaletteFor(familyStrategy, layerColors),
  };
}

export function rebaseVisualGenerationContextColors(
  generationContext: VisualGenerationContext,
  source: VisualGenerationContextColorSource,
): VisualGenerationContext {
  const layerColors = collectLayerColors(source);

  return {
    ...generationContext,
    layerColors,
    palette: deriveRecipePaletteFor(generationContext.familyStrategy, layerColors),
  };
}

export function updateVisualGenerationLayerColors(
  generationContext: VisualGenerationContext,
  layer: VisualLayerId,
  gradientStops: readonly AgeGradientStop[],
  backgroundColor: string,
  // Omitted: the palette stays.
  palette?: RecipePalette,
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
    palette: palette ?? generationContext.palette,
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

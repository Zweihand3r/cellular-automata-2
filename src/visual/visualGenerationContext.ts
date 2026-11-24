import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import type { VisualPreset } from '../constants/visualFamilyPresets';
import type { VisualFamilyLayer } from './visualFamilyColorGenerator';
import {
  deriveLayerPalette,
  type LayerPalette,
  type VisualPalette,
} from './visualRecipePalette';

export type VisualGenerationContext = {
  familyStrategy: VisualFamilyStrategyId;
  // Age's and Trails' swatches: what the last roll or shuffle drew, or
  // rebuilt from the gradients for presets, startup looks, and snapshots.
  palette: VisualPalette;
  // The preset the look came from (applied or rolled); the controls name it
  // while the gradients are still the preset's.
  preset?: VisualPreset;
};

export type VisualGenerationContextColorSource = {
  ageGradientStops: readonly AgeGradientStop[];
  backgroundColor: string;
  trailGradientStops: readonly AgeGradientStop[];
};

export type VisualGenerationContextSource =
  & VisualGenerationContextColorSource
  & {
    familyStrategy: VisualFamilyStrategyId;
    // Omitted: rebuilt from the gradients.
    palette?: VisualPalette;
    preset?: VisualPreset;
  };

export function captureVisualGenerationContext({
  familyStrategy,
  palette,
  preset,
  ...source
}: VisualGenerationContextSource): VisualGenerationContext {
  return {
    familyStrategy,
    palette: palette ?? derivePalette(source),
    ...(preset ? { preset } : {}),
  };
}

export function rebaseVisualGenerationContextColors(
  generationContext: VisualGenerationContext,
  source: VisualGenerationContextColorSource,
): VisualGenerationContext {
  return {
    ...generationContext,
    palette: derivePalette(source),
  };
}

export function updateVisualGenerationLayerPalette(
  generationContext: VisualGenerationContext,
  layer: VisualFamilyLayer,
  layerPalette: LayerPalette,
): VisualGenerationContext {
  return {
    ...generationContext,
    palette: { ...generationContext.palette, [layer]: layerPalette },
  };
}

function derivePalette({
  ageGradientStops,
  backgroundColor,
  trailGradientStops,
}: VisualGenerationContextColorSource): VisualPalette {
  return {
    age: deriveLayerPalette(ageGradientStops, backgroundColor),
    trails: deriveLayerPalette(trailGradientStops, backgroundColor),
  };
}

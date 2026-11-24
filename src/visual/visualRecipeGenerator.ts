import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import { pickWeighted, randomFloat, randomInteger } from '../utilities/randomUtils';
import { createLayerGradientFromColors } from './layerGradientRandomizer';
import type { VisualFamilyLayer } from './visualFamilyColorGenerator';
import type { VisualFamilyRefractoryBridgeId } from './visualFamilyRefractoryGenerator';
import {
  createPaletteColors,
  createRecipePalette,
  deriveRecipePalette,
  rerollRecipePalette,
  type RecipePalette,
} from './visualRecipePalette';
import {
  VISUAL_RECIPES,
  type VisualRecipe,
  type VisualRecipeForm,
} from './visualRecipes';

export type RecipeFamilyGradient = {
  strategy: VisualFamilyStrategyId;
  palette: RecipePalette;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

export type RecipeLayerGradient = {
  palette: RecipePalette;
  gradientStops: AgeGradientStop[];
  length: number;
  loop: boolean;
};

export function createRecipePaletteFor(
  strategy: VisualFamilyStrategyId,
  backgroundColor: string,
) {
  return createRecipePalette(VISUAL_RECIPES[strategy].palette, backgroundColor);
}

export function deriveRecipePaletteFor(
  strategy: VisualFamilyStrategyId,
  layerColors: Record<VisualFamilyLayer, readonly string[]>,
) {
  return deriveRecipePalette(VISUAL_RECIPES[strategy].palette, layerColors);
}

export function getRecipeRefractoryBridge(
  strategy: VisualFamilyStrategyId,
): VisualFamilyRefractoryBridgeId {
  return VISUAL_RECIPES[strategy].refractory;
}

// A full roll: a palette (fresh unless given) and both layers from one form.
export function createRecipeFamilyGradient({
  strategy,
  backgroundColor,
  palette = createRecipePaletteFor(strategy, backgroundColor),
}: {
  strategy: VisualFamilyStrategyId;
  backgroundColor: string;
  palette?: RecipePalette;
}): RecipeFamilyGradient {
  const recipe = VISUAL_RECIPES[strategy];
  const colors = createPaletteColors(palette, backgroundColor);
  const form = pickForm(recipe);
  const age = createLayerGradientFromColors(form.age, form.age.colors(colors), {
    backgroundColor,
    layer: 'age',
  });
  const trails = createLayerGradientFromColors(
    form.trails,
    form.trails.colors(colors),
    { backgroundColor, layer: 'trails' },
  );
  const ageLength = form.sharedLength
    ? randomInteger(...form.sharedLength)
    : age.length;
  const trailLength = form.sharedLength
    ? ageLength
    : form.trailsLengthRatio
      ? Math.round(ageLength * randomFloat(...form.trailsLengthRatio))
      : trails.length;

  return {
    strategy,
    palette,
    ageGradientStops: age.gradientStops,
    ageLength,
    ageLoop: age.loop,
    trailGradientStops: trails.gradientStops,
    trailLength,
    trailLoop: trails.loop,
  };
}

// An Active visual style reroll of one layer: its own anchors drawn again,
// the other layer's and shared ones kept, and the layer from a fresh form.
export function createRecipeLayerGradient({
  strategy,
  layer,
  backgroundColor,
  palette,
}: {
  strategy: VisualFamilyStrategyId;
  layer: VisualFamilyLayer;
  backgroundColor: string;
  palette: RecipePalette;
}): RecipeLayerGradient {
  const recipe = VISUAL_RECIPES[strategy];
  const nextPalette = rerollRecipePalette(
    recipe.palette,
    palette,
    layer,
    backgroundColor,
  );
  const form = pickForm(recipe);
  const spec = form[layer];
  const gradient = createLayerGradientFromColors(
    spec,
    spec.colors(createPaletteColors(nextPalette, backgroundColor)),
    { backgroundColor, layer },
  );

  return {
    palette: nextPalette,
    gradientStops: gradient.gradientStops,
    length: form.sharedLength
      ? randomInteger(...form.sharedLength)
      : gradient.length,
    loop: gradient.loop,
  };
}

function pickForm(recipe: VisualRecipe): VisualRecipeForm {
  return pickWeighted(recipe.forms.map((form) => ({
    value: form,
    weight: form.weight,
  })));
}

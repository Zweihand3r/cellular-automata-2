import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import { pickWeighted, randomFloat, randomInteger } from '../utilities/randomUtils';
import { createLayerGradientFromColors } from './layerGradientRandomizer';
import { createTonalRecipePalette } from './tonalRecipePalette';
import type { VisualFamilyLayer } from './visualFamilyColorGenerator';
import type { VisualFamilyRefractoryBridgeId } from './visualFamilyRefractoryGenerator';
import {
  createPaletteColors,
  createRecipePalette,
  rerollRecipeLayerPalette,
  type KeptPalette,
  type LayerPalette,
  type VisualPalette,
} from './visualRecipePalette';
import {
  VISUAL_RECIPES,
  type VisualRecipe,
  type VisualRecipeForm,
} from './visualRecipes';

export type RecipeFamilyGradient = {
  strategy: VisualFamilyStrategyId;
  palette: VisualPalette;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

export type RecipeLayerGradient = {
  // The layer's swatches after the reroll.
  palette: LayerPalette;
  gradientStops: AgeGradientStop[];
  length: number;
  loop: boolean;
};

// A full roll's palette for a style: fresh swatches, except the kept (locked)
// layers', which the style uses exactly as they are.
export function createRecipePaletteFor(
  strategy: VisualFamilyStrategyId,
  backgroundColor: string,
  kept?: KeptPalette,
) {
  return createRecipePalette(
    VISUAL_RECIPES[strategy].palette,
    backgroundColor,
    kept,
  );
}

export function getRecipeRefractoryBridge(
  strategy: VisualFamilyStrategyId,
): VisualFamilyRefractoryBridgeId {
  return VISUAL_RECIPES[strategy].refractory;
}

// The layer a recipe's look rests on, if one carries it alone.
export function getRecipeLeadLayer(
  strategy: VisualFamilyStrategyId,
): VisualFamilyLayer | undefined {
  return VISUAL_RECIPES[strategy].lead;
}

// A full roll: a palette (planned, or fresh) and both layers from one form.
export function createRecipeFamilyGradient({
  strategy,
  backgroundColor,
  palette,
}: {
  strategy: VisualFamilyStrategyId;
  backgroundColor: string;
  palette?: VisualPalette;
}): RecipeFamilyGradient {
  const recipe = VISUAL_RECIPES[strategy];
  const resolvedPalette = palette
    ?? createRecipePalette(recipe.palette, backgroundColor);
  const colors = createPaletteColors(resolvedPalette, backgroundColor);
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
    palette: resolvedPalette,
    ageGradientStops: age.gradientStops,
    ageLength,
    ageLoop: age.loop,
    trailGradientStops: trails.gradientStops,
    trailLength,
    trailLoop: trails.loop,
  };
}

// An Active recipe reroll of one layer, from a fresh form. The layer's
// swatches are drawn again (the other layer's kept), or, with
// `keepPalette`, they stay.
export function createRecipeLayerGradient({
  strategy,
  layer,
  backgroundColor,
  palette,
  keepPalette = false,
  tonal = false,
}: {
  strategy: VisualFamilyStrategyId;
  layer: VisualFamilyLayer;
  backgroundColor: string;
  palette: VisualPalette;
  keepPalette?: boolean;
  // A lineage tonal look: fresh swatches are grey values.
  tonal?: boolean;
}): RecipeLayerGradient {
  const recipe = VISUAL_RECIPES[strategy];
  const layerPalette = keepPalette
    ? palette[layer]
    : tonal
      ? createTonalRecipePalette(strategy, backgroundColor)[layer]
      : rerollRecipeLayerPalette(recipe.palette, palette, layer, backgroundColor);
  const form = pickForm(recipe);
  const spec = form[layer];
  const gradient = createLayerGradientFromColors(
    spec,
    spec.colors(createPaletteColors(
      { ...palette, [layer]: layerPalette },
      backgroundColor,
    )),
    { backgroundColor, layer },
  );

  return {
    palette: layerPalette,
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

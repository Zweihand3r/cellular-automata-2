import {
  VISUAL_FAMILY_STRATEGIES,
  type AgeGradientStop,
  type VisualFamilyStrategyId,
} from '../constants/visualPresets';
import type { VisualCompositionId } from '../constants/visualCompositions';
import { mixHexColors } from '../utilities/colorUtils';
import {
  pickWeightedKey,
  randomInteger,
  rollChance,
  type Weights,
} from '../utilities/randomUtils';
import {
  createTonalRecipePalette,
  getTonalForegroundColor,
} from './tonalRecipePalette';
import type { VisualFamilyRefractoryBridgeId } from './visualFamilyRefractoryGenerator';
import {
  createRecipeFamilyGradient,
  getRecipeLeadLayer,
  getRecipeRefractoryBridge,
} from './visualRecipeGenerator';
import type { VisualPalette } from './visualRecipePalette';

// Lineage tonal looks: grey value maps that lineage colors tint. Recipes
// whose look comes from their shape (layer styles, timing, structure) have a
// tonal version, drawn from a grey palette (tonalRecipePalette.ts) with the
// recipe's own layer styles and timing; Contrast is tonal-only: solid Alive
// cells with fading Trails.
const TONAL_RECIPE_IDS = [
  'cycle',
  'rise-fall',
  'flare-echo',
  'loop-fade',
  'burn-in',
  'polarity',
  'scan',
  'contour',
  'wake',
  'afterimage',
  'terrace',
] as const satisfies readonly VisualFamilyStrategyId[];

export type TonalRecipeId = (typeof TONAL_RECIPE_IDS)[number];

// Recipes whose look is mostly hue collapse into another in grey, so their
// focus weight goes to the nearest tonal recipe.
const TONAL_RECIPE_FOLDS: Record<
  Exclude<VisualFamilyStrategyId, TonalRecipeId>,
  TonalRecipeId
> = {
  // Polarity in fire and ice.
  heatmap: 'polarity',
  // Branches in opposite hue directions: opposite values in grey.
  divergence: 'polarity',
  // Glow, deep shade, ash: a rise and fall in grey.
  ember: 'rise-fall',
  // Looping colors on both layers.
  tide: 'cycle',
  plasma: 'cycle',
};

export type TonalGradientStyleId = 'contrast' | TonalRecipeId;

export type TonalGradientStyleSelection = 'any' | TonalGradientStyleId;

export type TonalGradientStyleOption = {
  id: TonalGradientStyleId;
  label: string;
};

export const TONAL_GRADIENT_STYLES: readonly TonalGradientStyleOption[] = [
  { id: 'contrast', label: 'Contrast' },
  ...VISUAL_FAMILY_STRATEGIES.flatMap(({ id, label }) =>
    isTonalRecipe(id) ? [{ id, label }] : [],
  ),
];

// A tonal roll planned before it runs, so the store can remember the recipe
// and its grey palette.
export type TonalVisualPlan = {
  style: TonalGradientStyleId;
  backgroundColor: string;
  // Null for Contrast, which has no recipe.
  palette: VisualPalette | null;
};

export type TonalGradientVisual = {
  backgroundColor: string;
  monoColor: string;
  // The layers the look shows before the refractory roll.
  baseCompositionId: VisualCompositionId;
  bridge: VisualFamilyRefractoryBridgeId;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

const TONAL_BACKGROUND_COLOR = '#000000';

// 'any' rolls Contrast now and then, otherwise a tonal recipe from the
// weights, with each other recipe's weight folded into its nearest.
export function createTonalVisualPlan({
  backgroundColor = TONAL_BACKGROUND_COLOR,
  contrastChance,
  recipeWeights,
  selection,
}: {
  backgroundColor?: string;
  contrastChance: number;
  recipeWeights: Weights<VisualFamilyStrategyId>;
  selection: TonalGradientStyleSelection;
}): TonalVisualPlan {
  const style: TonalGradientStyleId = selection !== 'any'
    ? selection
    : rollChance(contrastChance)
      ? 'contrast'
      : pickWeightedKey(foldTonalRecipeWeights(recipeWeights));

  return {
    style,
    backgroundColor,
    palette: style === 'contrast'
      ? null
      : createTonalRecipePalette(style, backgroundColor),
  };
}

export function createTonalGradientVisual(
  plan: TonalVisualPlan,
): TonalGradientVisual {
  const { backgroundColor, palette, style } = plan;
  const foreground = getTonalForegroundColor(backgroundColor);

  if (style === 'contrast' || !palette) {
    return createContrastVisual(backgroundColor, foreground);
  }

  const gradient = createRecipeFamilyGradient({
    strategy: style,
    backgroundColor,
    palette,
  });
  const lead = getRecipeLeadLayer(style);

  return {
    backgroundColor,
    monoColor: foreground,
    baseCompositionId: lead === 'age'
      ? 'age'
      : lead === 'trails'
        ? 'trails'
        : 'age-trails',
    bridge: getRecipeRefractoryBridge(style),
    ageGradientStops: gradient.ageGradientStops,
    ageLength: gradient.ageLength,
    ageLoop: gradient.ageLoop,
    trailGradientStops: gradient.trailGradientStops,
    trailLength: gradient.trailLength,
    trailLoop: gradient.trailLoop,
  };
}

function isTonalRecipe(id: VisualFamilyStrategyId): id is TonalRecipeId {
  return (TONAL_RECIPE_IDS as readonly string[]).includes(id);
}

function foldTonalRecipeWeights(
  weights: Weights<VisualFamilyStrategyId>,
): Weights<TonalRecipeId> {
  const folded = Object.fromEntries(
    TONAL_RECIPE_IDS.map((id) => [id, 0]),
  ) as Record<TonalRecipeId, number>;

  for (const [id, weight] of Object.entries(weights) as [
    VisualFamilyStrategyId,
    number,
  ][]) {
    folded[isTonalRecipe(id) ? id : TONAL_RECIPE_FOLDS[id]] += weight;
  }

  return folded;
}

// Solid Alive cells; Trails fade from the foreground through a middle grey to
// the background.
function createContrastVisual(
  backgroundColor: string,
  foreground: string,
): TonalGradientVisual {
  const middle = mixHexColors(
    backgroundColor,
    foreground,
    randomInteger(40, 62) / 100,
  );
  const nearBackground = mixHexColors(
    backgroundColor,
    foreground,
    randomInteger(8, 22) / 100,
  );
  const middlePosition = randomInteger(30, 55);

  return {
    backgroundColor,
    monoColor: foreground,
    baseCompositionId: 'base-only',
    bridge: 'polarity',
    ageGradientStops: [
      { color: foreground, position: 0 },
      { color: foreground, position: 100 },
    ],
    ageLength: randomInteger(96, 180),
    ageLoop: false,
    trailGradientStops: [
      { color: foreground, position: 0 },
      { color: middle, position: middlePosition },
      { color: nearBackground, position: randomInteger(middlePosition + 15, 90) },
      { color: backgroundColor, position: 100 },
    ],
    trailLength: randomInteger(110, 220),
    trailLoop: false,
  };
}

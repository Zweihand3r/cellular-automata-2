import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import type { VisualFamilyStrategyId } from '../../constants/visualPresets';
import { getContrastRatio, parseHexColor } from '../../utilities/colorUtils';
import type { Weights } from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';

// Corona's boiling interiors (rule role `corona-boiling`) keep every cell
// young, so the sun shows the start of its Age gradient. They pair only with
// looks whose Age starts on a colour: full rolls allow them after picking one
// of `visual.coronaBoilingRecipes`, or with Visual locked when the current
// Age gradient starts on a colour (`visual.coronaBoilingStartContrast`
// against the background), and Visual rolls over a boiling sun pick only
// those recipes. Only full rolls that seed the sun boil it
// (instrumentRandomizer.ts); seeds cover it with noise (seedRandomizer.ts).
const BOILING_RECIPES: ReadonlySet<VisualFamilyStrategyId> = new Set(
  RANDOMIZER_CONFIG['2d'].visual.coronaBoilingRecipes,
);
const BOILING_PRESET_IDS: ReadonlySet<string> = new Set(
  RANDOMIZER_CONFIG['2d'].rule.curatedPresetIds['corona-boiling'],
);

export function isCoronaBoilingRecipe(strategy: VisualFamilyStrategyId) {
  return BOILING_RECIPES.has(strategy);
}

export function hasCoronaBoilingRule(
  state: Pick<InstrumentState, 'rulePresetSource'>,
) {
  return BOILING_PRESET_IDS.has(state.rulePresetSource?.id ?? '');
}

export function ageGradientStartsOnColor(
  state: Pick<InstrumentState, 'ageGradientStops' | 'backgroundColor'>,
) {
  const startColor = state.ageGradientStops[0]?.color;

  return startColor !== undefined
    && getContrastRatio(
      parseHexColor(startColor),
      parseHexColor(state.backgroundColor),
    ) >= RANDOMIZER_CONFIG['2d'].visual.coronaBoilingStartContrast;
}

export function filterCoronaBoilingRecipeWeights(
  weights: Weights<VisualFamilyStrategyId>,
): Weights<VisualFamilyStrategyId> {
  return Object.fromEntries(
    Object.entries(weights).map(([strategy, weight]) => [
      strategy,
      BOILING_RECIPES.has(strategy as VisualFamilyStrategyId) ? weight : 0,
    ]),
  ) as Weights<VisualFamilyStrategyId>;
}

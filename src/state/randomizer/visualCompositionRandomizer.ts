import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  VISUAL_COMPOSITION_RECIPES,
  getVisualCompositionRecipe,
  type VisualCompositionId,
} from '../../constants/visualCompositions';
import type {
  TrailOnset,
  VisualLayers,
} from '../../constants/visualLayers';
import { getRefractoryStateCount } from '../../simulation/rules/ruleStateCount';
import {
  pickWeightedKey,
  rollChance,
  type Weights,
} from '../../utilities/randomUtils';
import type { TonalGradientProfile } from '../../visual/tonalGradientGenerator';

export type RandomVisualComposition = {
  trailOnset: TrailOnset;
  visualLayers: VisualLayers;
};

// Callers resolve focus-specific weights and chances from their own config.
export function createRandomVisualComposition({
  afterRefractoryChance,
  currentTrailOnset,
  stateCount,
  weights,
}: {
  afterRefractoryChance: number;
  currentTrailOnset: TrailOnset;
  stateCount: number;
  weights: Weights<VisualCompositionId>;
}): RandomVisualComposition {
  const refractoryAvailable = getRefractoryStateCount(stateCount) > 0;
  const candidates = VISUAL_COMPOSITION_RECIPES.filter(({ visualLayers }) => (
    refractoryAvailable || !visualLayers.refractory
  )).map(({ id }) => id);
  const recipe = getVisualCompositionRecipe(
    pickWeightedKey(weights, candidates),
  );

  return {
    visualLayers: { ...recipe.visualLayers },
    trailOnset: resolveRandomTrailOnset(
      recipe.visualLayers,
      currentTrailOnset,
      afterRefractoryChance,
    ),
  };
}

export function createTonalVisualComposition({
  afterRefractoryChance,
  baseCompositionId,
  currentTrailOnset,
  profile,
  stateCount,
}: {
  afterRefractoryChance: number;
  baseCompositionId: VisualCompositionId;
  currentTrailOnset: TrailOnset;
  profile: TonalGradientProfile;
  stateCount: number;
}): RandomVisualComposition {
  const recipe = getVisualCompositionRecipe(baseCompositionId);
  const refractoryAvailable = getRefractoryStateCount(stateCount) > 0;
  const visualLayers = {
    ...recipe.visualLayers,
    refractory: refractoryAvailable && rollChance(
      RANDOMIZER_CONFIG['2d'].visual.tonal.refractoryChance[profile],
    ),
  };

  return {
    visualLayers,
    trailOnset: resolveRandomTrailOnset(
      visualLayers,
      currentTrailOnset,
      afterRefractoryChance,
    ),
  };
}

export function resolveRandomTrailOnset(
  visualLayers: VisualLayers,
  currentTrailOnset: TrailOnset,
  afterRefractoryChance: number,
) {
  if (!visualLayers.trails) {
    return currentTrailOnset;
  }

  if (!visualLayers.refractory) {
    return 'at-death';
  }

  if (afterRefractoryChance === 1) {
    return 'after-refractory';
  }

  return rollChance(afterRefractoryChance)
    ? 'after-refractory'
    : 'at-death';
}

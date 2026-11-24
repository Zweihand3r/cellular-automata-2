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

export type RandomVisualComposition = {
  trailOnset: TrailOnset;
  visualLayers: VisualLayers;
};

// Callers resolve focus-specific weights and chances from their own config.
// A recipe's lead layer narrows the pick to compositions that show it, among
// those the focus weights; when it weights none, any composition can roll.
export function createRandomVisualComposition({
  afterRefractoryChance,
  currentTrailOnset,
  leadLayer,
  stateCount,
  weights,
}: {
  afterRefractoryChance: number;
  currentTrailOnset: TrailOnset;
  leadLayer?: 'age' | 'trails';
  stateCount: number;
  weights: Weights<VisualCompositionId>;
}): RandomVisualComposition {
  const refractoryAvailable = getRefractoryStateCount(stateCount) > 0;
  const candidates = VISUAL_COMPOSITION_RECIPES.filter(({ visualLayers }) => (
    refractoryAvailable || !visualLayers.refractory
  )).map(({ id }) => id);
  const leadCandidates = leadLayer
    ? candidates.filter((id) => (
        getVisualCompositionRecipe(id).visualLayers[leadLayer]
        && weights[id] > 0
      ))
    : [];
  const recipe = getVisualCompositionRecipe(
    pickWeightedKey(
      weights,
      leadCandidates.length > 0 ? leadCandidates : candidates,
    ),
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
  stateCount,
}: {
  afterRefractoryChance: number;
  baseCompositionId: VisualCompositionId;
  currentTrailOnset: TrailOnset;
  stateCount: number;
}): RandomVisualComposition {
  const recipe = getVisualCompositionRecipe(baseCompositionId);
  const refractoryAvailable = getRefractoryStateCount(stateCount) > 0;
  const visualLayers = {
    ...recipe.visualLayers,
    refractory: refractoryAvailable && rollChance(
      RANDOMIZER_CONFIG['2d'].visual.tonal.refractoryChance,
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

function resolveRandomTrailOnset(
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

import { RANDOMIZER_CONFIG, type RandomizerInstrumentId } from '../../constants/randomizerConfig';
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
import { pickWeightedKey, rollChance } from '../../utilities/randomUtils';

export type VisualCompositionRandomizerProfile = 'any' | 'structured';

export type RandomVisualComposition = {
  trailOnset: TrailOnset;
  visualLayers: VisualLayers;
};

export function createRandomVisualComposition({
  instrumentId,
  currentTrailOnset,
  profile,
  stateCount,
}: {
  instrumentId: RandomizerInstrumentId;
  currentTrailOnset: TrailOnset;
  profile: VisualCompositionRandomizerProfile;
  stateCount: number;
}): RandomVisualComposition {
  const weights = RANDOMIZER_CONFIG[instrumentId].visual.compositionWeights[profile];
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
      profile,
      instrumentId,
    ),
  };
}

export function createTonalVisualComposition({
  baseCompositionId,
  currentTrailOnset,
  profile,
  stateCount,
}: {
  baseCompositionId: VisualCompositionId;
  currentTrailOnset: TrailOnset;
  profile: VisualCompositionRandomizerProfile;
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
      profile,
      '2d',
    ),
  };
}

export function resolveRandomTrailOnset(
  visualLayers: VisualLayers,
  currentTrailOnset: TrailOnset,
  profile: VisualCompositionRandomizerProfile,
  instrumentId: RandomizerInstrumentId,
) {
  if (!visualLayers.trails) {
    return currentTrailOnset;
  }

  if (!visualLayers.refractory) {
    return 'at-death';
  }

  const chance: number = RANDOMIZER_CONFIG[instrumentId].visual.afterRefractoryChance[profile];
  if (chance === 1) {
    return 'after-refractory';
  }

  return rollChance(chance)
    ? 'after-refractory'
    : 'at-death';
}

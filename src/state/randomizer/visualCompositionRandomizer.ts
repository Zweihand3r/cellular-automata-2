import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  VISUAL_COMPOSITION_RECIPES,
  getVisualCompositionRecipe,
  type VisualCompositionId,
} from '../../constants/visualCompositions';
import {
  areVisualLayersEqual,
  type RegionBComposition,
  type TrailOnset,
  type VisualLayers,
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

// Region B shows its own layers on `ownChance` of rolls, drawn from the focus
// weights among compositions that differ from Region A's and suit Region B's
// own state count. Otherwise it matches A, keeping its last own layers.
export function createRandomRegionBComposition({
  current,
  ownChance,
  regionAVisualLayers,
  stateCount,
  weights,
}: {
  current: RegionBComposition;
  ownChance: number;
  regionAVisualLayers: VisualLayers;
  stateCount: number;
  weights: Weights<VisualCompositionId>;
}): RegionBComposition {
  const refractoryAvailable = getRefractoryStateCount(stateCount) > 0;
  const candidates = VISUAL_COMPOSITION_RECIPES.filter(({ id, visualLayers }) => (
    weights[id] > 0
    && (refractoryAvailable || !visualLayers.refractory)
    && !areVisualLayersEqual(visualLayers, regionAVisualLayers)
  )).map(({ id }) => id);

  if (candidates.length === 0 || !rollChance(ownChance)) {
    return {
      matchesRegionA: true,
      visualLayers: { ...current.visualLayers },
    };
  }

  return {
    matchesRegionA: false,
    visualLayers: {
      ...getVisualCompositionRecipe(
        pickWeightedKey(weights, candidates),
      ).visualLayers,
    },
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

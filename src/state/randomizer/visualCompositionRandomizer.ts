import {
  getVisualCompositionRecipe,
  type VisualCompositionId,
} from '../../constants/visualCompositions';
import type {
  TrailOnset,
  VisualLayers,
} from '../../constants/visualLayers';
import { getRefractoryStateCount } from '../../simulation/rules/ruleStateCount';
import { randomFloat, rollChance } from '../../utilities/randomUtils';

export type VisualCompositionRandomizerProfile = 'any' | 'structured';

export type RandomVisualComposition = {
  trailOnset: TrailOnset;
  visualLayers: VisualLayers;
};

type WeightedComposition = {
  id: VisualCompositionId;
  weight: number;
};

const ANY_AFTER_REFRACTORY_CHANCE = 0.65;
const ANY_TONAL_REFRACTORY_CHANCE = 0.45;
const STRUCTURED_TONAL_REFRACTORY_CHANCE = 0.55;

const ANY_COMPOSITIONS: readonly WeightedComposition[] = [
  { id: 'base-only', weight: 5 },
  { id: 'age', weight: 15 },
  { id: 'refractory', weight: 8 },
  { id: 'trails', weight: 10 },
  { id: 'age-refractory', weight: 15 },
  { id: 'age-trails', weight: 17 },
  { id: 'refractory-trails', weight: 10 },
  { id: 'all-layers', weight: 20 },
];

// Structured visuals stay anchored to living-cell age. Refractory is an
// optional finite transition, not a replacement for the live structure.
const STRUCTURED_COMPOSITIONS: readonly WeightedComposition[] = [
  { id: 'age', weight: 30 },
  { id: 'age-refractory', weight: 25 },
  { id: 'age-trails', weight: 20 },
  { id: 'all-layers', weight: 25 },
];

export function createRandomVisualComposition({
  currentTrailOnset,
  profile,
  stateCount,
}: {
  currentTrailOnset: TrailOnset;
  profile: VisualCompositionRandomizerProfile;
  stateCount: number;
}): RandomVisualComposition {
  const source = profile === 'structured'
    ? STRUCTURED_COMPOSITIONS
    : ANY_COMPOSITIONS;
  const refractoryAvailable = getRefractoryStateCount(stateCount) > 0;
  const candidates = refractoryAvailable
    ? source
    : source.filter(({ id }) => (
        !getVisualCompositionRecipe(id).visualLayers.refractory
      ));
  const recipe = getVisualCompositionRecipe(
    pickWeightedComposition(candidates),
  );

  return {
    visualLayers: { ...recipe.visualLayers },
    trailOnset: resolveRandomTrailOnset(
      recipe.visualLayers,
      currentTrailOnset,
      profile,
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
      profile === 'structured'
        ? STRUCTURED_TONAL_REFRACTORY_CHANCE
        : ANY_TONAL_REFRACTORY_CHANCE,
    ),
  };

  return {
    visualLayers,
    trailOnset: resolveRandomTrailOnset(
      visualLayers,
      currentTrailOnset,
      profile,
    ),
  };
}

export function resolveRandomTrailOnset(
  visualLayers: VisualLayers,
  currentTrailOnset: TrailOnset,
  profile: VisualCompositionRandomizerProfile,
) {
  if (!visualLayers.trails) {
    return currentTrailOnset;
  }

  if (!visualLayers.refractory) {
    return 'at-death';
  }

  if (profile === 'structured') {
    return 'after-refractory';
  }

  return rollChance(ANY_AFTER_REFRACTORY_CHANCE)
    ? 'after-refractory'
    : 'at-death';
}

function pickWeightedComposition(
  compositions: readonly WeightedComposition[],
) {
  const totalWeight = compositions.reduce(
    (sum, composition) => sum + composition.weight,
    0,
  );
  let roll = randomFloat(0, totalWeight);

  for (const composition of compositions) {
    roll -= composition.weight;

    if (roll <= 0) {
      return composition.id;
    }
  }

  return compositions.at(-1)?.id ?? 'base-only';
}

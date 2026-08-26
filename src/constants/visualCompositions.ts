import type { TrailOnset, VisualLayers } from './visualLayers';

export type VisualCompositionId =
  | 'base-only'
  | 'age'
  | 'refractory'
  | 'trails'
  | 'age-refractory'
  | 'age-trails'
  | 'refractory-trails'
  | 'all-layers';

export type VisualCompositionRecipe = {
  id: VisualCompositionId;
  label: string;
  trailOnset?: TrailOnset;
  visualLayers: VisualLayers;
};

export const VISUAL_COMPOSITION_RECIPES = [
  {
    id: 'base-only',
    label: 'Base only',
    visualLayers: { age: false, refractory: false, trails: false },
  },
  {
    id: 'age',
    label: 'Age',
    visualLayers: { age: true, refractory: false, trails: false },
  },
  {
    id: 'refractory',
    label: 'Refractory',
    visualLayers: { age: false, refractory: true, trails: false },
  },
  {
    id: 'trails',
    label: 'Trails',
    trailOnset: 'at-death',
    visualLayers: { age: false, refractory: false, trails: true },
  },
  {
    id: 'age-refractory',
    label: 'Age + Refractory',
    visualLayers: { age: true, refractory: true, trails: false },
  },
  {
    id: 'age-trails',
    label: 'Age + Trails',
    trailOnset: 'at-death',
    visualLayers: { age: true, refractory: false, trails: true },
  },
  {
    id: 'refractory-trails',
    label: 'Refractory + Trails',
    trailOnset: 'after-refractory',
    visualLayers: { age: false, refractory: true, trails: true },
  },
  {
    id: 'all-layers',
    label: 'All layers',
    trailOnset: 'after-refractory',
    visualLayers: { age: true, refractory: true, trails: true },
  },
] as const satisfies readonly VisualCompositionRecipe[];

export function getVisualCompositionId(
  visualLayers: VisualLayers,
): VisualCompositionId {
  const { age, refractory, trails } = visualLayers;

  if (age && refractory && trails) {
    return 'all-layers';
  }

  if (age && refractory) {
    return 'age-refractory';
  }

  if (age && trails) {
    return 'age-trails';
  }

  if (refractory && trails) {
    return 'refractory-trails';
  }

  if (age) {
    return 'age';
  }

  if (refractory) {
    return 'refractory';
  }

  if (trails) {
    return 'trails';
  }

  return 'base-only';
}

export function getVisualCompositionRecipe(
  compositionId: VisualCompositionId,
): VisualCompositionRecipe {
  const recipe = VISUAL_COMPOSITION_RECIPES.find(
    (candidate) => candidate.id === compositionId,
  );

  if (!recipe) {
    throw new Error(`Unknown visual composition: ${compositionId}`);
  }

  return recipe;
}

export type VisualLayerId = 'age' | 'refractory' | 'trails';

export type VisualLayers = Record<VisualLayerId, boolean>;

export type TrailOnset = 'at-death' | 'after-refractory';

export const DEFAULT_VISUAL_LAYERS: VisualLayers = {
  age: false,
  refractory: false,
  trails: false,
};

export const DEFAULT_TRAIL_ONSET: TrailOnset = 'at-death';

// Region B shows Region A's layers or its own. Trail onset, lengths, and
// loops stay shared: they advance in the simulation, not the display.
export type RegionBComposition = {
  matchesRegionA: boolean;
  visualLayers: VisualLayers;
};

export const DEFAULT_REGION_B_COMPOSITION: RegionBComposition = {
  matchesRegionA: true,
  visualLayers: { ...DEFAULT_VISUAL_LAYERS },
};

export function cloneRegionBComposition(
  composition: RegionBComposition,
): RegionBComposition {
  return {
    matchesRegionA: composition.matchesRegionA,
    visualLayers: { ...composition.visualLayers },
  };
}

export function resolveRegionBVisualLayers(
  visualLayers: VisualLayers,
  composition: RegionBComposition,
): VisualLayers {
  return composition.matchesRegionA ? visualLayers : composition.visualLayers;
}

export function areVisualLayersEqual(
  first: VisualLayers,
  second: VisualLayers,
) {
  return first.age === second.age
    && first.refractory === second.refractory
    && first.trails === second.trails;
}

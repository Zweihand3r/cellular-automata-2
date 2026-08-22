export type VisualLayerId = 'age' | 'refractory' | 'trails';

export type VisualLayers = Record<VisualLayerId, boolean>;

export type TrailOnset = 'at-death' | 'after-refractory';

export const DEFAULT_VISUAL_LAYERS: VisualLayers = {
  age: false,
  refractory: false,
  trails: false,
};

export const DEFAULT_TRAIL_ONSET: TrailOnset = 'at-death';

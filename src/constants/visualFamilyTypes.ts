import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from './visualPresets';
import type { VisualCompositionId } from './visualCompositions';
import type { TrailOnset } from './visualLayers';

export type VisualFamilyAppearance = {
  strategy: VisualFamilyStrategyId;
  backgroundColor: string;
  monoColor: string;
  ageGradientStops: readonly AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  refractoryGradientStops: readonly AgeGradientStop[];
  trailGradientStops: readonly AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

export type VisualPreset = VisualFamilyAppearance & {
  id: string;
  name: string;
  compositionId: VisualCompositionId;
  trailOnset: TrailOnset;
  // Can be the look a session opens with (black background, white Alive).
  startup?: boolean;
};

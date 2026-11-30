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
  // A close variant of another preset (its id): it shares that preset's roll
  // slot, so variants never thin out other presets of the recipe, and it
  // stays out of preset menus and lists.
  variantOf?: string;
  // Rolled only where it is listed by id (a Specimens specimen's look, a
  // Regions pairing's own presets), never by recipe weight.
  listedOnly?: boolean;
};

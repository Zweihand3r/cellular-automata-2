import {
  LAYER_GRADIENT_STYLES,
  type LayerGradientStyleId,
} from '../constants/visualPresets';
import {
  REFRACTORY_LAYER_STYLES,
  type RefractoryLayerStyleId,
} from './refractoryLayerRandomizer';

export const VISUAL_GENERATION_CONTEXT_STYLE_ID =
  'visual-generation-context' as const;

const VISUAL_GENERATION_CONTEXT_STYLE_OPTION = {
  id: VISUAL_GENERATION_CONTEXT_STYLE_ID,
  label: 'Active visual style',
} as const;

// Age and Trails offer the same styles; each layer keeps its own selection
// and weights.
export type AgeLayerRandomizerStyleSelection =
  | 'any'
  | LayerGradientStyleId
  | typeof VISUAL_GENERATION_CONTEXT_STYLE_ID;

export type RefractoryLayerRandomizerStyleSelection =
  | 'any'
  | RefractoryLayerStyleId
  | typeof VISUAL_GENERATION_CONTEXT_STYLE_ID;

export type TrailLayerRandomizerStyleSelection =
  AgeLayerRandomizerStyleSelection;

export const AGE_LAYER_RANDOMIZER_STYLES = [
  ...LAYER_GRADIENT_STYLES,
  VISUAL_GENERATION_CONTEXT_STYLE_OPTION,
] as const;

export const REFRACTORY_LAYER_RANDOMIZER_STYLES = [
  ...REFRACTORY_LAYER_STYLES,
  VISUAL_GENERATION_CONTEXT_STYLE_OPTION,
] as const;

export const TRAIL_LAYER_RANDOMIZER_STYLES = AGE_LAYER_RANDOMIZER_STYLES;

export function usesVisualGenerationContext(
  selection: string,
): selection is typeof VISUAL_GENERATION_CONTEXT_STYLE_ID {
  return selection === VISUAL_GENERATION_CONTEXT_STYLE_ID;
}

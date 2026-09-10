import {
  AGE_GRADIENT_STYLES,
  TRAIL_GRADIENT_STYLES,
  type AgeGradientStyleId,
  type TrailGradientStyleId,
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

export type AgeLayerRandomizerStyleSelection =
  | 'any'
  | AgeGradientStyleId
  | typeof VISUAL_GENERATION_CONTEXT_STYLE_ID;

export type RefractoryLayerRandomizerStyleSelection =
  | 'any'
  | RefractoryLayerStyleId
  | typeof VISUAL_GENERATION_CONTEXT_STYLE_ID;

export type TrailLayerRandomizerStyleSelection =
  | 'any'
  | TrailGradientStyleId
  | typeof VISUAL_GENERATION_CONTEXT_STYLE_ID;

export const AGE_LAYER_RANDOMIZER_STYLES = [
  ...AGE_GRADIENT_STYLES,
  VISUAL_GENERATION_CONTEXT_STYLE_OPTION,
] as const;

export const REFRACTORY_LAYER_RANDOMIZER_STYLES = [
  ...REFRACTORY_LAYER_STYLES,
  VISUAL_GENERATION_CONTEXT_STYLE_OPTION,
] as const;

export const TRAIL_LAYER_RANDOMIZER_STYLES = [
  ...TRAIL_GRADIENT_STYLES,
  VISUAL_GENERATION_CONTEXT_STYLE_OPTION,
] as const;

export function usesVisualGenerationContext(
  selection: string,
): selection is typeof VISUAL_GENERATION_CONTEXT_STYLE_ID {
  return selection === VISUAL_GENERATION_CONTEXT_STYLE_ID;
}

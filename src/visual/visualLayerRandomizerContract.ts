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

export const ACTIVE_VISUAL_STYLE_ID = 'active-visual-style' as const;

const ACTIVE_VISUAL_STYLE_OPTION = {
  id: ACTIVE_VISUAL_STYLE_ID,
  label: 'Active visual style',
} as const;

export type AgeLayerRandomizerStyleSelection =
  | 'any'
  | AgeGradientStyleId
  | typeof ACTIVE_VISUAL_STYLE_ID;

export type RefractoryLayerRandomizerStyleSelection =
  | 'any'
  | RefractoryLayerStyleId
  | typeof ACTIVE_VISUAL_STYLE_ID;

export type TrailLayerRandomizerStyleSelection =
  | 'any'
  | TrailGradientStyleId
  | typeof ACTIVE_VISUAL_STYLE_ID;

export const AGE_LAYER_RANDOMIZER_STYLES = [
  ...AGE_GRADIENT_STYLES,
  ACTIVE_VISUAL_STYLE_OPTION,
] as const;

export const REFRACTORY_LAYER_RANDOMIZER_STYLES = [
  ...REFRACTORY_LAYER_STYLES,
  ACTIVE_VISUAL_STYLE_OPTION,
] as const;

export const TRAIL_LAYER_RANDOMIZER_STYLES = [
  ...TRAIL_GRADIENT_STYLES,
  ACTIVE_VISUAL_STYLE_OPTION,
] as const;

export function usesActiveVisualStyle(
  selection: string,
): selection is typeof ACTIVE_VISUAL_STYLE_ID {
  return selection === ACTIVE_VISUAL_STYLE_ID;
}

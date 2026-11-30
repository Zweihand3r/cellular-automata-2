import { RANDOMIZER_CONFIG, type RandomizerInstrumentId } from '../constants/randomizerConfig';
import type {
  AgeGradientStop,
  LayerGradientStyleId,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import type { TrailOnset } from '../constants/visualLayers';
import { pickWeightedKey } from '../utilities/randomUtils';
import { createRandomBackgroundColor } from './backgroundColorRandomizer';
import { createRandomLayerGradient } from './layerGradientRandomizer';
import { createRandomMonoColor } from './monoColorRandomizer';
import { scalePhaseLengths } from './phaseLengthScale';
import { createVisualFamilyRefractoryGradient } from './visualFamilyRefractoryGenerator';
import {
  createRecipeFamilyGradient,
  getRecipeRefractoryBridge,
} from './visualRecipeGenerator';
import {
  getPaletteColors,
  getUsedSwatchColors,
  type VisualPalette,
} from './visualRecipePalette';

export type RandomVisualFamily = {
  backgroundColor: string;
  monoColor: string;
  palette: VisualPalette;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  refractoryGradientStops: AgeGradientStop[];
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

export type RandomVisualFamilyOptions = {
  instrumentId: RandomizerInstrumentId;
  // Omitted: drawn from the even recipe shuffle weights.
  strategy?: VisualFamilyStrategyId;
  backgroundColor?: string;
  // Omitted: a fresh palette for the style.
  palette?: VisualPalette;
  stateCount: number;
  trailOnset: TrailOnset;
  // Multiplies the rolled age and trail lengths; 1 keeps them as generated.
  lengthScale: number;
  // Parts of the look a caller pins (a Specimens specimen), applied before
  // the refractory gradient reads the trails.
  pinned?: PinnedLook;
};

export type PinnedLook = {
  // Age always loops.
  ageLoop?: boolean;
  // A Trails layer style drawn from the recipe's Trails swatches in place of
  // its Trails gradient.
  trailStyle?: LayerGradientStyleId;
  // A Trails length kept as given (unscaled) and unlooped.
  trailLength?: number;
  // Trails always loop (after any pinned length).
  trailLoop?: boolean;
};

export function createRandomVisualFamily({
  instrumentId,
  strategy = pickWeightedKey(
    RANDOMIZER_CONFIG[instrumentId].visual.recipeShuffleWeights,
  ),
  backgroundColor = createRandomBackgroundColor(),
  palette,
  stateCount,
  trailOnset,
  lengthScale,
  pinned,
}: RandomVisualFamilyOptions): RandomVisualFamily {
  // Scale before the refractory gradient reads the trail length.
  const familyGradient = applyPinnedLook(
    scalePhaseLengths(
      createRecipeFamilyGradient({ strategy, backgroundColor, palette }),
      lengthScale,
    ),
    backgroundColor,
    instrumentId,
    pinned,
  );
  const monoColor = createRandomMonoColor(backgroundColor, [
    ...familyGradient.ageGradientStops,
    ...familyGradient.trailGradientStops,
  ]);
  const refractoryGradientStops = createVisualFamilyRefractoryGradient({
    ageGradientStops: familyGradient.ageGradientStops,
    bridge: getRecipeRefractoryBridge(strategy),
    backgroundColor,
    monoColor,
    stateCount,
    swatches: getUsedSwatchColors(familyGradient.palette, {
      age: familyGradient.ageGradientStops,
      trails: familyGradient.trailGradientStops,
    }),
    trailGradientStops: familyGradient.trailGradientStops,
    trailLength: familyGradient.trailLength,
    trailLoop: familyGradient.trailLoop,
    trailOnset,
  });

  return {
    backgroundColor,
    monoColor,
    palette: familyGradient.palette,
    ageGradientStops: familyGradient.ageGradientStops,
    ageLength: familyGradient.ageLength,
    ageLoop: familyGradient.ageLoop,
    refractoryGradientStops,
    trailGradientStops: familyGradient.trailGradientStops,
    trailLength: familyGradient.trailLength,
    trailLoop: familyGradient.trailLoop,
  };
}

// A pinned look's loops and Trails length, without its Trails style (a
// lineage tonal look keeps its own). A pinned Trails loop comes last, over a
// pinned length's unlooped Trails.
export function applyPinnedPhases<
  T extends { ageLoop: boolean; trailLength: number; trailLoop: boolean },
>(visual: T, pinned: PinnedLook | undefined): T {
  if (!pinned) {
    return visual;
  }

  return {
    ...visual,
    ...(pinned.ageLoop ? { ageLoop: true } : {}),
    ...(pinned.trailLength !== undefined
      ? { trailLength: pinned.trailLength, trailLoop: false }
      : {}),
    ...(pinned.trailLoop ? { trailLoop: true } : {}),
  };
}

// Also applied to a preset that follows a specimen's look
// (state/randomizer/visualFamilyRandomizer.ts).
export function applyPinnedLook<
  T extends {
    ageLoop: boolean;
    palette: VisualPalette;
    trailGradientStops: AgeGradientStop[];
    trailLength: number;
    trailLoop: boolean;
  },
>(
  gradient: T,
  backgroundColor: string,
  instrumentId: RandomizerInstrumentId,
  pinned: PinnedLook | undefined,
): T {
  if (!pinned) {
    return gradient;
  }

  return applyPinnedPhases({
    ...gradient,
    ...(pinned.trailStyle
      ? {
          trailGradientStops: createRandomLayerGradient({
            instrumentId,
            layer: 'trails',
            backgroundColor,
            sourceColors: getPaletteColors(gradient.palette.trails),
            style: pinned.trailStyle,
          }).gradientStops,
        }
      : {}),
  }, pinned);
}

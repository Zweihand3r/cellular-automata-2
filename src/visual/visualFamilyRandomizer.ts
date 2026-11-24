import { RANDOMIZER_CONFIG, type RandomizerInstrumentId } from '../constants/randomizerConfig';
import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import type { TrailOnset } from '../constants/visualLayers';
import { pickWeightedKey } from '../utilities/randomUtils';
import { createRandomBackgroundColor } from './backgroundColorRandomizer';
import { createRandomMonoColor } from './monoColorRandomizer';
import { scalePhaseLengths } from './phaseLengthScale';
import { createVisualFamilyRefractoryGradient } from './visualFamilyRefractoryGenerator';
import {
  createRecipeFamilyGradient,
  getRecipeRefractoryBridge,
} from './visualRecipeGenerator';
import {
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
  // Omitted: drawn from the Random focus's weights.
  strategy?: VisualFamilyStrategyId;
  backgroundColor?: string;
  // Omitted: a fresh palette for the style.
  palette?: VisualPalette;
  stateCount: number;
  trailOnset: TrailOnset;
  // Multiplies the rolled age and trail lengths; 1 keeps them as generated.
  lengthScale: number;
};

export function createRandomVisualFamily({
  instrumentId,
  strategy = pickWeightedKey(
    RANDOMIZER_CONFIG[instrumentId].visual.familyStrategyWeights.random,
  ),
  backgroundColor = createRandomBackgroundColor(),
  palette,
  stateCount,
  trailOnset,
  lengthScale,
}: RandomVisualFamilyOptions): RandomVisualFamily {
  // Scale before the refractory gradient reads the trail length.
  const familyGradient = scalePhaseLengths(
    createRecipeFamilyGradient({ strategy, backgroundColor, palette }),
    lengthScale,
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

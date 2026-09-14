import type { RandomizerInstrumentId } from '../constants/randomizerConfig';
import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../constants/visualPresets';
import type { TrailOnset } from '../constants/visualLayers';
import { createRandomBackgroundColor } from './backgroundColorRandomizer';
import { createRandomMonoColor } from './monoColorRandomizer';
import { createVisualFamilyRefractoryGradient } from './visualFamilyRefractoryGenerator';
import { createRandomVisualFamilyGradient } from './visualFamilyStrategyGenerator';

export type RandomVisualFamily = {
  backgroundColor: string;
  monoColor: string;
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
  strategy?: VisualFamilyStrategyId;
  backgroundColor?: string;
  stateCount: number;
  trailOnset: TrailOnset;
};

export function createRandomVisualFamily({
  instrumentId,
  strategy,
  backgroundColor = createRandomBackgroundColor(),
  stateCount,
  trailOnset,
}: RandomVisualFamilyOptions): RandomVisualFamily {
  const familyGradient = createRandomVisualFamilyGradient({
    instrumentId,
    backgroundColor,
    strategy,
  });
  const monoColor = createRandomMonoColor(backgroundColor, [
    ...familyGradient.ageGradientStops,
    ...familyGradient.trailGradientStops,
  ]);
  const refractoryGradientStops = createVisualFamilyRefractoryGradient({
    ageGradientStops: familyGradient.ageGradientStops,
    strategy: familyGradient.strategy,
    backgroundColor,
    monoColor,
    stateCount,
    trailGradientStops: familyGradient.trailGradientStops,
    trailLength: familyGradient.trailLength,
    trailLoop: familyGradient.trailLoop,
    trailOnset,
  });

  return {
    backgroundColor,
    monoColor,
    ageGradientStops: familyGradient.ageGradientStops,
    ageLength: familyGradient.ageLength,
    ageLoop: familyGradient.ageLoop,
    refractoryGradientStops,
    trailGradientStops: familyGradient.trailGradientStops,
    trailLength: familyGradient.trailLength,
    trailLoop: familyGradient.trailLoop,
  };
}

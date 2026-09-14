import type { RandomizerInstrumentId } from '../../constants/randomizerConfig';
import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import type { TrailOnset } from '../../constants/visualLayers';
import { createRandomVisualFamily } from '../../visual/visualFamilyRandomizer';
import {
  pickRandomVisualFamilyStrategy,
} from '../../visual/visualFamilyStrategyGenerator';

export type VisualFamilyRandomizerState = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  backgroundColor: string;
  monoColor: string;
  refractoryGradientStops: AgeGradientStop[];
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
};

export type VisualFamilyRandomizerLocks = {
  ageLength: boolean;
  ageLoop: boolean;
  backgroundColor: boolean;
  trailLength: boolean;
  trailLoop: boolean;
};

type RandomVisualFamilyPatchOptions = {
  instrumentId: RandomizerInstrumentId;
  backgroundBehavior?: 'lock-aware' | 'preserve';
  backgroundColor?: string;
  stateCount: number;
  strategy?: VisualFamilyStrategyId;
  trailOnset?: TrailOnset;
};

export type VisualFamilyGenerationPlan = {
  backgroundColor: string;
  strategy: VisualFamilyStrategyId;
};

export function createRandomVisualFamilyPatch(
  state: VisualFamilyRandomizerState,
  locks: VisualFamilyRandomizerLocks,
  {
    instrumentId,
    backgroundBehavior = 'lock-aware',
    backgroundColor,
    stateCount,
    strategy,
    trailOnset = state.trailOnset,
  }: RandomVisualFamilyPatchOptions,
): Partial<VisualFamilyRandomizerState> {
  const preserveBackground = backgroundBehavior === 'preserve'
    || locks.backgroundColor;
  const visual = createRandomVisualFamily({
    instrumentId,
    strategy,
    backgroundColor: preserveBackground
      ? state.backgroundColor
      : backgroundColor,
    stateCount,
    trailOnset,
  });

  return {
    ...(preserveBackground
      ? {}
      : { backgroundColor: visual.backgroundColor }),
    monoColor: visual.monoColor,
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    refractoryGradientStops: visual.refractoryGradientStops,
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: visual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
  };
}

export function resolveVisualFamilyStrategy(
  strategies: { visualFamily: 'any' | VisualFamilyStrategyId },
  instrumentId: RandomizerInstrumentId,
): VisualFamilyStrategyId {
  return strategies.visualFamily === 'any'
    ? pickRandomVisualFamilyStrategy(instrumentId)
    : strategies.visualFamily;
}

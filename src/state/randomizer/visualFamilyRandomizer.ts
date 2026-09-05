import type {
  VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import type { TrailOnset } from '../../constants/visualLayers';
import { createRandomVisualFamily } from '../../visual/visualFamilyRandomizer';
import {
  pickRandomVisualFamilyStrategy,
} from '../../visual/visualFamilyStrategyGenerator';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type {
  RandomizerLocks,
  RandomizerStrategies,
} from './randomizerTypes';

type RandomVisualFamilyPatchOptions = {
  backgroundBehavior?: 'lock-aware' | 'preserve';
  backgroundColor?: string;
  strategy?: VisualFamilyStrategyId;
  trailOnset?: TrailOnset;
};

export type VisualFamilyGenerationPlan = {
  backgroundColor: string;
  strategy: VisualFamilyStrategyId;
};

export function createRandomVisualFamilyPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  {
    backgroundBehavior = 'lock-aware',
    backgroundColor,
    strategy,
    trailOnset = state.trailOnset,
  }: RandomVisualFamilyPatchOptions = {},
): Partial<InstrumentState> {
  const preserveBackground = backgroundBehavior === 'preserve'
    || locks.backgroundColor;
  const visual = createRandomVisualFamily({
    strategy,
    backgroundColor: preserveBackground
      ? state.backgroundColor
      : backgroundColor,
    stateCount: state.rule.stateCount,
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
  strategies: RandomizerStrategies,
): VisualFamilyStrategyId {
  return strategies.visualFamily === 'any'
    ? pickRandomVisualFamilyStrategy()
    : strategies.visualFamily;
}

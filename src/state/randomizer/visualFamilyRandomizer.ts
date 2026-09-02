import type {
  VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import type { TrailOnset } from '../../constants/visualLayers';
import { createRandomVisualFamily } from '../../visual/visualFamilyRandomizer';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type {
  RandomizerLocks,
  RandomizerStrategies,
} from './randomizerTypes';

type RandomVisualFamilyPatchOptions = {
  backgroundBehavior?: 'lock-aware' | 'preserve';
  strategy?: VisualFamilyStrategyId;
  trailOnset?: TrailOnset;
};

export function createRandomVisualFamilyPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  {
    backgroundBehavior = 'lock-aware',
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
      : undefined,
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
) {
  return strategies.visualFamily === 'any'
    ? undefined
    : strategies.visualFamily;
}

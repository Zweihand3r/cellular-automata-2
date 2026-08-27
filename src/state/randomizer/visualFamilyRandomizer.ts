import type {
  VisualFamilyArchetypeId,
} from '../../constants/visualPresets';
import type { TrailOnset } from '../../constants/visualLayers';
import { createRandomVisualFamily } from '../../visual/visualFamilyRandomizer';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type {
  RandomizerLocks,
  RandomizerStrategies,
} from './randomizerTypes';

export function createRandomVisualFamilyPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetype?: VisualFamilyArchetypeId,
  trailOnset: TrailOnset = state.trailOnset,
): Partial<InstrumentState> {
  const visual = createRandomVisualFamily({
    archetype,
    backgroundColor: locks.backgroundColor
      ? state.backgroundColor
      : undefined,
    stateCount: state.rule.stateCount,
    trailOnset,
  });

  return {
    ...(locks.backgroundColor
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

export function resolveVisualFamilyArchetype(
  strategies: RandomizerStrategies,
) {
  return strategies.visualFamily === 'any'
    ? undefined
    : strategies.visualFamily;
}

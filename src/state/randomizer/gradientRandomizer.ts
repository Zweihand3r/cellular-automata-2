import type {
  AgeGradientArchetypeId,
  DecayGradientArchetypeId,
  LifecycleGradientArchetypeId,
  RefractoryGradientArchetypeId,
} from '../../constants/visualPresets';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
} from '../../visual/ageGradientRandomizer';
import {
  createRandomDecayGradient,
  createRandomDecayGradientStopColors,
} from '../../visual/decayGradientRandomizer';
import { createRandomLifecycleGradient } from '../../visual/lifecycleGradientRandomizer';
import { createRandomMonoColor } from '../../visual/monoColorRandomizer';
import {
  createRandomRefractoryGradient,
  createRandomRefractoryGradientStopColors,
} from '../../visual/refractoryGradientRandomizer';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type {
  RandomizerArchetypes,
  RandomizerLocks,
} from './randomizerTypes';

export function createRandomAgeGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetype?: AgeGradientArchetypeId,
): Partial<InstrumentState> {
  const visual = createRandomAgeGradient({
    archetype,
    backgroundColor: state.backgroundColor,
  });

  return {
    monoColor: createRandomMonoColor(
      state.backgroundColor,
      visual.ageGradientStops,
    ),
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
  };
}

export function createRandomAgeGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    ageGradientStops: createRandomAgeGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.ageGradientStops,
    }),
  };
}

export function createRandomDecayGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetype?: DecayGradientArchetypeId,
): Partial<InstrumentState> {
  const visual = createRandomDecayGradient({
    archetype,
    backgroundColor: state.backgroundColor,
  });

  return {
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: visual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: visual.decayLoop }),
  };
}

export function createRandomDecayGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    decayGradientStops: createRandomDecayGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.decayGradientStops,
    }),
  };
}

export function createRandomLifecycleGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetype?: LifecycleGradientArchetypeId,
): Partial<InstrumentState> {
  const visual = createRandomLifecycleGradient({
    archetype,
    backgroundColor: state.backgroundColor,
  });

  return {
    monoColor: createRandomMonoColor(
      state.backgroundColor,
      visual.ageGradientStops,
    ),
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: visual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: visual.decayLoop }),
  };
}

export function createRandomRefractoryGradientPatch(
  state: InstrumentState,
  archetype?: RefractoryGradientArchetypeId,
): Partial<InstrumentState> {
  return createRandomRefractoryGradient({
    archetype,
    backgroundColor: state.backgroundColor,
    stateCount: state.rule.stateCount,
  });
}

export function createRandomRefractoryGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    refractoryGradientStops: createRandomRefractoryGradientStopColors({
      aliveColor: state.refractoryAliveColor,
      backgroundColor: state.backgroundColor,
      stateCount: state.rule.stateCount,
      stops: state.refractoryGradientStops,
    }),
  };
}

export function resolveAgeArchetype(archetypes: RandomizerArchetypes) {
  return archetypes.ageGradient === 'any'
    ? undefined
    : archetypes.ageGradient;
}

export function resolveDecayArchetype(archetypes: RandomizerArchetypes) {
  return archetypes.decayGradient === 'any'
    ? undefined
    : archetypes.decayGradient;
}

export function resolveLifecycleArchetype(archetypes: RandomizerArchetypes) {
  return archetypes.lifecycleGradient === 'any'
    ? undefined
    : archetypes.lifecycleGradient;
}

export function resolveRefractoryArchetype(archetypes: RandomizerArchetypes) {
  return archetypes.refractoryGradient === 'any'
    ? undefined
    : archetypes.refractoryGradient;
}

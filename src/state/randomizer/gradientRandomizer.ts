import type {
  AgeGradientStyleId,
  DecayGradientStyleId,
  LifecycleGradientStyleId,
  RefractoryGradientStyleId,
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
  RandomizerStrategies,
  RandomizerLocks,
} from './randomizerTypes';

export function createRandomAgeGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  style?: AgeGradientStyleId,
): Partial<InstrumentState> {
  const visual = createRandomAgeGradient({
    style,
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
  style?: DecayGradientStyleId,
): Partial<InstrumentState> {
  const visual = createRandomDecayGradient({
    style,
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
  style?: LifecycleGradientStyleId,
): Partial<InstrumentState> {
  const visual = createRandomLifecycleGradient({
    style,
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
  style?: RefractoryGradientStyleId,
): Partial<InstrumentState> {
  return createRandomRefractoryGradient({
    style,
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

export function resolveAgeGradientStyle(strategies: RandomizerStrategies) {
  return strategies.ageGradient === 'any'
    ? undefined
    : strategies.ageGradient;
}

export function resolveDecayGradientStyle(strategies: RandomizerStrategies) {
  return strategies.decayGradient === 'any'
    ? undefined
    : strategies.decayGradient;
}

export function resolveLifecycleGradientStyle(strategies: RandomizerStrategies) {
  return strategies.lifecycleGradient === 'any'
    ? undefined
    : strategies.lifecycleGradient;
}

export function resolveRefractoryGradientStyle(strategies: RandomizerStrategies) {
  return strategies.refractoryGradient === 'any'
    ? undefined
    : strategies.refractoryGradient;
}

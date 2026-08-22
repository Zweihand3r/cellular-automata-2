import type {
  AgeGradientStyleId,
  TrailGradientStyleId,
  LifecycleGradientStyleId,
  RefractoryGradientStyleId,
} from '../../constants/visualPresets';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
} from '../../visual/ageGradientRandomizer';
import {
  createRandomTrailGradient,
  createRandomTrailGradientStopColors,
} from '../../visual/trailGradientRandomizer';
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

export function createRandomTrailGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  style?: TrailGradientStyleId,
): Partial<InstrumentState> {
  const visual = createRandomTrailGradient({
    style,
    backgroundColor: state.backgroundColor,
  });

  return {
    monoColor: visual.monoColor,
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: visual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
  };
}

export function createRandomTrailGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    trailGradientStops: createRandomTrailGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.trailGradientStops,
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
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    monoColor: visual.monoColor,
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: visual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
  };
}

export function createRandomRefractoryGradientPatch(
  state: InstrumentState,
  style?: RefractoryGradientStyleId,
): Partial<InstrumentState> {
  const visual = createRandomRefractoryGradient({
    style,
    backgroundColor: state.backgroundColor,
    stateCount: state.rule.stateCount,
  });

  return {
    monoColor: visual.refractoryAliveColor,
    refractoryGradientStops: visual.refractoryGradientStops,
  };
}

export function createRandomRefractoryGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    refractoryGradientStops: createRandomRefractoryGradientStopColors({
      aliveColor: state.monoColor,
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

export function resolveTrailGradientStyle(strategies: RandomizerStrategies) {
  return strategies.trailGradient === 'any'
    ? undefined
    : strategies.trailGradient;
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

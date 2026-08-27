import type {
  AgeGradientStyleId,
  TrailGradientStyleId,
} from '../../constants/visualPresets';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
} from '../../visual/ageGradientRandomizer';
import {
  createRandomTrailGradient,
  createRandomTrailGradientStopColors,
} from '../../visual/trailGradientRandomizer';
import {
  createRandomRefractoryLayerGradient,
  createRandomRefractoryLayerGradientStopColors,
  type RefractoryLayerStyleId,
} from '../../visual/refractoryLayerRandomizer';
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

export function createRandomRefractoryGradientPatch(
  state: InstrumentState,
  style?: RefractoryLayerStyleId,
): Partial<InstrumentState> {
  const visual = createRandomRefractoryLayerGradient({
    ageGradientStops: state.ageGradientStops,
    style,
    backgroundColor: state.backgroundColor,
    monoColor: state.monoColor,
    stateCount: state.rule.stateCount,
    trailGradientStops: state.trailGradientStops,
    trailLength: state.trailLength,
    trailLoop: state.trailLoop,
    trailOnset: state.trailOnset,
  });

  return {
    refractoryGradientStops: visual.refractoryGradientStops,
  };
}

export function createRandomRefractoryGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    refractoryGradientStops: createRandomRefractoryLayerGradientStopColors({
      ageGradientStops: state.ageGradientStops,
      backgroundColor: state.backgroundColor,
      monoColor: state.monoColor,
      stateCount: state.rule.stateCount,
      stops: state.refractoryGradientStops,
      trailGradientStops: state.trailGradientStops,
      trailLength: state.trailLength,
      trailLoop: state.trailLoop,
      trailOnset: state.trailOnset,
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

export function resolveRefractoryGradientStyle(strategies: RandomizerStrategies) {
  return strategies.refractoryGradient === 'any'
    ? undefined
    : strategies.refractoryGradient;
}

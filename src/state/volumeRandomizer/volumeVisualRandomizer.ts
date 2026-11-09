import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
} from '../../constants/visualPresets';
import { randomInteger } from '../../utilities/randomUtils';
import type { VisualGenerationContext } from '../../visual/visualGenerationContext';
import type {
  AgeLayerRandomizerStyleSelection,
  RefractoryLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
} from '../../visual/visualLayerRandomizerContract';
import {
  createRandomAgeGradientPatch,
  createRandomAgeGradientStopColorsPatch,
  createRandomRefractoryGradientPatch,
  createRandomRefractoryGradientStopColorsPatch,
  createRandomTrailGradientPatch,
  createRandomTrailGradientStopColorsPatch,
} from '../randomizer/gradientRandomizer';
import {
  createRandomVisualComposition,
} from '../randomizer/visualCompositionRandomizer';
import {
  createRandomVisualFamilyPatch,
  resolveVisualFamilyStrategy,
  type VisualFamilyGenerationPlan,
} from '../randomizer/visualFamilyRandomizer';
import type { VolumeInstrumentState } from '../volume/volumeTypes';
import type {
  VolumeRandomizerFocus,
  VolumeRandomizerLocks,
  VolumeRandomizerStrategies,
} from './volumeRandomizerTypes';

export function createRandomVolumeVisualPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  strategies: VolumeRandomizerStrategies,
  instrumentFocus: VolumeRandomizerFocus = 'random',
  visualFamilyPlan?: VisualFamilyGenerationPlan,
): Partial<VolumeInstrumentState> {
  const composition = locks.composition
    ? {
        trailOnset: state.trailOnset,
        visualLayers: state.visualLayers,
      }
    : createRandomVisualComposition({
        afterRefractoryChance:
          RANDOMIZER_CONFIG['3d'].visual.afterRefractoryChance[instrumentFocus],
        currentTrailOnset: state.trailOnset,
        stateCount: state.stateCount,
        weights: RANDOMIZER_CONFIG['3d'].visual.compositionWeights[instrumentFocus],
      });
  const trailOnset = locks.trailOnset
    ? state.trailOnset
    : composition.trailOnset;
  const familyPatch = createRandomVisualFamilyPatch(state, locks, {
    instrumentId: '3d',
    backgroundColor: visualFamilyPlan?.backgroundColor,
    stateCount: state.stateCount,
    strategy: visualFamilyPlan?.strategy
      ?? resolveVisualFamilyStrategy(strategies, '3d'),
    trailOnset,
  });

  return {
    ...familyPatch,
    ...(!locks.composition
      ? { visualLayers: { ...composition.visualLayers } }
      : {}),
    ...(!locks.composition && !locks.trailOnset ? { trailOnset } : {}),
    ...(!locks.ageLength && instrumentFocus === 'structured'
      ? { ageLength: randomInteger(...STRUCTURED_VISUAL_AGE_LENGTH_RANGE) }
      : {}),
    ...(!locks.ageLoop && instrumentFocus === 'structured'
      ? { ageLoop: false }
      : {}),
  };
}

export function createRandomVolumeVisualFamilyPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  visualFamilyPlan: VisualFamilyGenerationPlan,
): Partial<VolumeInstrumentState> {
  return createRandomVisualFamilyPatch(state, locks, {
    instrumentId: '3d',
    backgroundBehavior: 'preserve',
    ...visualFamilyPlan,
    stateCount: state.stateCount,
  });
}

export function createRandomVolumeAgeGradientPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  style: AgeLayerRandomizerStyleSelection,
  useVisualColors: boolean,
  context: VisualGenerationContext,
): Partial<VolumeInstrumentState> {
  return createRandomAgeGradientPatch(
    state,
    locks,
    style,
    useVisualColors,
    context,
    '3d',
  );
}

export function createRandomVolumeAgeGradientStopColorsPatch(
  state: VolumeInstrumentState,
): Partial<VolumeInstrumentState> {
  return createRandomAgeGradientStopColorsPatch(state);
}

export function createRandomVolumeRefractoryGradientPatch(
  state: VolumeInstrumentState,
  style: RefractoryLayerRandomizerStyleSelection,
  useVisualColors: boolean,
  context: VisualGenerationContext,
): Partial<VolumeInstrumentState> {
  return createRandomRefractoryGradientPatch(
    state,
    state.stateCount,
    style,
    useVisualColors,
    context,
    '3d',
  );
}

export function createRandomVolumeRefractoryGradientStopColorsPatch(
  state: VolumeInstrumentState,
): Partial<VolumeInstrumentState> {
  return createRandomRefractoryGradientStopColorsPatch(state, state.stateCount, '3d');
}

export function createRandomVolumeTrailGradientPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  style: TrailLayerRandomizerStyleSelection,
  useVisualColors: boolean,
  context: VisualGenerationContext,
): Partial<VolumeInstrumentState> {
  return createRandomTrailGradientPatch(
    state,
    locks,
    style,
    useVisualColors,
    context,
    '3d',
  );
}

export function createRandomVolumeTrailGradientStopColorsPatch(
  state: VolumeInstrumentState,
): Partial<VolumeInstrumentState> {
  return createRandomTrailGradientStopColorsPatch(state);
}

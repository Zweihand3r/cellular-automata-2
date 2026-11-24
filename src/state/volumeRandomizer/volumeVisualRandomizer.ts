import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  FRACTALS_VISUAL_TRAIL_LENGTH_RANGE,
  STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
} from '../../constants/visualPresets';
import { randomInteger } from '../../utilities/randomUtils';
import type { VisualGenerationContext } from '../../visual/visualGenerationContext';
import { getRecipeLeadLayer } from '../../visual/visualRecipeGenerator';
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
  type LayerGradientPatch,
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
} from './volumeRandomizerTypes';

// Volume grids stay below the reference size for rolled age and trail
// lengths, so Volume rolls keep the generated lengths.
const VOLUME_PHASE_LENGTH_SCALE = 1;

// Global and section rolls ignore the Recipe selector.
export function createRandomVolumeVisualPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  instrumentFocus: VolumeRandomizerFocus,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
): Partial<VolumeInstrumentState> {
  const strategy = visualFamilyPlan?.strategy
    ?? resolveVisualFamilyStrategy(
      'any',
      RANDOMIZER_CONFIG['3d'].visual.familyStrategyWeights[instrumentFocus],
    );
  const composition = locks.composition
    ? {
        trailOnset: state.trailOnset,
        visualLayers: state.visualLayers,
      }
    : createRandomVisualComposition({
        afterRefractoryChance:
          RANDOMIZER_CONFIG['3d'].visual.afterRefractoryChance[instrumentFocus],
        currentTrailOnset: state.trailOnset,
        leadLayer: getRecipeLeadLayer(strategy),
        stateCount: state.stateCount,
        weights: RANDOMIZER_CONFIG['3d'].visual.compositionWeights[instrumentFocus],
      });
  const trailOnset = locks.trailOnset
    ? state.trailOnset
    : composition.trailOnset;
  const familyPatch = createRandomVisualFamilyPatch(state, locks, {
    instrumentId: '3d',
    backgroundColor: visualFamilyPlan?.backgroundColor,
    palette: visualFamilyPlan?.palette,
    preset: visualFamilyPlan?.preset,
    stateCount: state.stateCount,
    strategy,
    trailOnset,
    lengthScale: VOLUME_PHASE_LENGTH_SCALE,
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
    // Fractals' trails hold only the last few steps, so they steady the
    // strobing fractal without filling the volume.
    ...(!locks.trailLength && instrumentFocus === 'fractals'
      ? { trailLength: randomInteger(...FRACTALS_VISUAL_TRAIL_LENGTH_RANGE) }
      : {}),
    ...(!locks.trailLoop && instrumentFocus === 'fractals'
      ? { trailLoop: false }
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
    lengthScale: VOLUME_PHASE_LENGTH_SCALE,
  });
}

export function createRandomVolumeAgeGradientPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  style: AgeLayerRandomizerStyleSelection,
  context: VisualGenerationContext,
): LayerGradientPatch {
  return createRandomAgeGradientPatch(
    state,
    locks,
    style,
    context,
    '3d',
    VOLUME_PHASE_LENGTH_SCALE,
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
  context: VisualGenerationContext,
): Partial<VolumeInstrumentState> {
  return createRandomRefractoryGradientPatch(
    state,
    state.stateCount,
    style,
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
  context: VisualGenerationContext,
): LayerGradientPatch {
  return createRandomTrailGradientPatch(
    state,
    locks,
    style,
    context,
    '3d',
    VOLUME_PHASE_LENGTH_SCALE,
  );
}

export function createRandomVolumeTrailGradientStopColorsPatch(
  state: VolumeInstrumentState,
): Partial<VolumeInstrumentState> {
  return createRandomTrailGradientStopColorsPatch(state);
}

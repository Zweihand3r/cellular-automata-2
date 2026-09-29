import {
  STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
  type VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import { randomInteger } from '../../utilities/randomUtils';
import {
  createTonalGradientVisual,
  type TonalGradientProfile,
  type TonalGradientStyleId,
  type TonalGradientStyleSelection,
} from '../../visual/tonalGradientGenerator';
import {
  createVisualFamilyRefractoryGradient,
} from '../../visual/visualFamilyRefractoryGenerator';
import type { InstrumentState } from '../instrument/instrumentTypes';
import {
  selectIndexedLineageControlsAvailable,
  selectMaximumActiveRuleStateCount,
} from '../instrument/selectors';
import {
  createRandomVisualFamilyPatch,
  resolveVisualFamilyStrategy,
  type VisualFamilyGenerationPlan,
} from './visualFamilyRandomizer';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
  RandomizerStrategies,
  VisualRandomizerOverride,
} from './randomizerTypes';
import {
  createRandomVisualComposition,
  createTonalVisualComposition,
  type VisualCompositionRandomizerProfile,
} from './visualCompositionRandomizer';

type GlobalVisualRandomizerProfile = {
  composition: VisualCompositionRandomizerProfile;
  ageLengthRange?: readonly [min: number, max: number];
  ageLoop?: boolean;
};

const ANY_GLOBAL_VISUAL_PROFILE: GlobalVisualRandomizerProfile = {
  composition: 'any',
};

const STRUCTURED_GLOBAL_VISUAL_PROFILE: GlobalVisualRandomizerProfile = {
  composition: 'structured',
  ageLengthRange: STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
  ageLoop: false,
};

const TONAL_REFRACTORY_STYLES: Record<
  TonalGradientStyleId,
  VisualFamilyStrategyId
> = {
  contrast: 'polarity',
  echo: 'flare-echo',
  fade: 'burn-in',
  flare: 'flare-echo',
  'flare-echo': 'flare-echo',
  'loop-fade': 'loop-fade',
  pulse: 'cycle',
  rise: 'rise-fall',
  'rise-fall': 'rise-fall',
};

export function createGlobalVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  strategies: RandomizerStrategies,
  instrumentFocus: InstrumentRandomizerFocus,
  visualRandomizerOverride: VisualRandomizerOverride,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
): Partial<InstrumentState> {
  const profile = instrumentFocus === 'structured'
    ? STRUCTURED_GLOBAL_VISUAL_PROFILE
    : ANY_GLOBAL_VISUAL_PROFILE;

  if (
    visualRandomizerOverride === 'lineage-tonal' &&
    selectIndexedLineageControlsAvailable(state)
  ) {
    return createLineageTonalGradientPatch(
      state,
      locks,
      strategies.tonalGradient,
      instrumentFocus === 'structured' ? 'structured' : 'default',
    );
  }

  return createRandomVisualPatch(
    state,
    locks,
    strategies,
    profile,
    visualFamilyPlan,
  );
}

export function createSectionVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  strategies: RandomizerStrategies,
  visualRandomizerOverride: VisualRandomizerOverride,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
): Partial<InstrumentState> {
  if (
    visualRandomizerOverride === 'lineage-tonal' &&
    selectIndexedLineageControlsAvailable(state)
  ) {
    return createLineageTonalGradientPatch(
      state,
      locks,
      strategies.tonalGradient,
    );
  }

  return createRandomVisualPatch(
    state,
    locks,
    strategies,
    ANY_GLOBAL_VISUAL_PROFILE,
    visualFamilyPlan,
  );
}

export function createLineageTonalGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  style: TonalGradientStyleSelection,
  profile: TonalGradientProfile = 'default',
): Partial<InstrumentState> {
  const stateCount = selectMaximumActiveRuleStateCount(state);
  const backgroundColor = locks.backgroundColor
    ? state.backgroundColor
    : undefined;
  const visual = createTonalGradientVisual({
    backgroundColor,
    style,
    profile,
    purpose: 'lineage',
  });
  const composition = locks.composition
    ? {
        trailOnset: state.trailOnset,
        visualLayers: state.visualLayers,
      }
    : createTonalVisualComposition({
        baseCompositionId: visual.baseCompositionId,
        currentTrailOnset: state.trailOnset,
        profile: profile === 'structured' ? 'structured' : 'any',
        stateCount,
      });
  const trailOnset = locks.trailOnset
    ? state.trailOnset
    : composition.trailOnset;
  const refractoryGradientStops = createVisualFamilyRefractoryGradient({
    ageGradientStops: visual.ageGradientStops,
    backgroundColor: visual.backgroundColor,
    monoColor: visual.monoColor,
    paletteMode: 'tonal',
    stateCount,
    strategy: TONAL_REFRACTORY_STYLES[visual.style],
    trailGradientStops: visual.trailGradientStops,
    trailLength: visual.trailLength,
    trailLoop: visual.trailLoop,
    trailOnset,
  });

  return {
    ...(!locks.backgroundColor && visual.backgroundColor !== state.backgroundColor
      ? { backgroundColor: visual.backgroundColor }
      : {}),
    monoColor: visual.monoColor,
    ...(!locks.composition
      ? { visualLayers: { ...composition.visualLayers } }
      : {}),
    ...(!locks.composition && !locks.trailOnset ? { trailOnset } : {}),
    lineageColorEnabled: true,
    lineageMixAmount: 1,
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    refractoryGradientStops,
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: visual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
  };
}

function createRandomVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  strategies: RandomizerStrategies,
  profile: GlobalVisualRandomizerProfile,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
): Partial<InstrumentState> {
  const stateCount = selectMaximumActiveRuleStateCount(state);
  const composition = locks.composition
    ? {
        trailOnset: state.trailOnset,
        visualLayers: state.visualLayers,
      }
    : createRandomVisualComposition({
        instrumentId: '2d',
        currentTrailOnset: state.trailOnset,
        profile: profile.composition,
        stateCount,
      });
  const trailOnset = locks.trailOnset
    ? state.trailOnset
    : composition.trailOnset;
  const familyPatch = createRandomVisualFamilyPatch(
    state,
    locks,
    {
      instrumentId: '2d',
      backgroundColor: visualFamilyPlan?.backgroundColor,
      stateCount,
      strategy: visualFamilyPlan?.strategy
        ?? resolveVisualFamilyStrategy(strategies, '2d'),
      trailOnset,
    },
  );

  return {
    ...familyPatch,
    ...(!locks.composition
      ? { visualLayers: { ...composition.visualLayers } }
      : {}),
    ...(!locks.composition && !locks.trailOnset ? { trailOnset } : {}),
    ...createGlobalVisualProfilePatch(locks, profile),
  };
}

function createGlobalVisualProfilePatch(
  locks: RandomizerLocks,
  profile: GlobalVisualRandomizerProfile,
): Partial<InstrumentState> {
  return {
    ...(!locks.ageLength && profile.ageLengthRange
      ? { ageLength: randomInteger(...profile.ageLengthRange) }
      : {}),
    ...(!locks.ageLoop && profile.ageLoop !== undefined
      ? { ageLoop: profile.ageLoop }
      : {}),
  };
}

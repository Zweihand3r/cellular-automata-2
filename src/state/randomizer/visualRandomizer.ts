import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  BLOOM_VISUAL_RING_AGE_LENGTH_RANGE,
  BLOOM_VISUAL_SWEEP_AGE_LENGTH_RANGE,
  STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
  type VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import { randomInteger, rollChance } from '../../utilities/randomUtils';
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
} from './visualCompositionRandomizer';

type AgeLengthRange = readonly [min: number, max: number];

type GlobalVisualRandomizerProfile = {
  focus: InstrumentRandomizerFocus;
  // Omitted keeps the visual family's age loop.
  ageLoopChance?: number;
  ageLengthRange?: AgeLengthRange;
  // Replaces ageLengthRange when age loops.
  loopedAgeLengthRange?: AgeLengthRange;
};

const GLOBAL_VISUAL_PROFILES: Readonly<
  Record<InstrumentRandomizerFocus, GlobalVisualRandomizerProfile>
> = {
  random: { focus: 'random' },
  structured: {
    focus: 'structured',
    ageLoopChance: 0,
    ageLengthRange: STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
  },
  // Growth rules keep most cells alive, so age records when each cell was
  // born: looped age draws growth rings, unlooped age a gradient behind the edge.
  bloom: {
    focus: 'bloom',
    ageLoopChance: 0.55,
    ageLengthRange: BLOOM_VISUAL_SWEEP_AGE_LENGTH_RANGE,
    loopedAgeLengthRange: BLOOM_VISUAL_RING_AGE_LENGTH_RANGE,
  },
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
  if (
    visualRandomizerOverride === 'lineage-tonal' &&
    selectIndexedLineageControlsAvailable(state)
  ) {
    return createLineageTonalGradientPatch(
      state,
      locks,
      strategies.tonalGradient,
      instrumentFocus,
    );
  }

  return createRandomVisualPatch(
    state,
    locks,
    strategies,
    GLOBAL_VISUAL_PROFILES[instrumentFocus],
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
    GLOBAL_VISUAL_PROFILES.random,
    visualFamilyPlan,
  );
}

export function createLineageTonalGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  style: TonalGradientStyleSelection,
  focus: InstrumentRandomizerFocus = 'random',
): Partial<InstrumentState> {
  const profile: TonalGradientProfile = focus === 'structured'
    ? 'structured'
    : 'default';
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
        afterRefractoryChance:
          RANDOMIZER_CONFIG['2d'].visual.afterRefractoryChance[focus],
        baseCompositionId: visual.baseCompositionId,
        currentTrailOnset: state.trailOnset,
        profile,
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
        afterRefractoryChance:
          RANDOMIZER_CONFIG['2d'].visual.afterRefractoryChance[profile.focus],
        currentTrailOnset: state.trailOnset,
        stateCount,
        weights: RANDOMIZER_CONFIG['2d'].visual.compositionWeights[profile.focus],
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
    ...createGlobalVisualProfilePatch(
      locks,
      profile,
      familyPatch.ageLoop ?? state.ageLoop,
    ),
  };
}

function createGlobalVisualProfilePatch(
  locks: RandomizerLocks,
  profile: GlobalVisualRandomizerProfile,
  currentAgeLoop: boolean,
): Partial<InstrumentState> {
  const ageLoopChance = locks.ageLoop ? undefined : profile.ageLoopChance;
  const ageLoop = ageLoopChance === undefined
    ? currentAgeLoop
    : rollChance(ageLoopChance);
  const ageLengthRange = ageLoop
    ? profile.loopedAgeLengthRange ?? profile.ageLengthRange
    : profile.ageLengthRange;

  return {
    ...(!locks.ageLength && ageLengthRange
      ? { ageLength: randomInteger(...ageLengthRange) }
      : {}),
    ...(ageLoopChance === undefined ? {} : { ageLoop }),
  };
}

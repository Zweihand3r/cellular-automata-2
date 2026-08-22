import {
  STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
  type ShadingMode,
} from '../../constants/visualPresets';
import { choose, randomInteger } from '../../utilities/randomUtils';
import {
  createRandomAgeGradient,
  createRandomBackgroundColor,
} from '../../visual/ageGradientRandomizer';
import { createRandomTrailGradient } from '../../visual/trailGradientRandomizer';
import { createRandomLifecycleGradient } from '../../visual/lifecycleGradientRandomizer';
import {
  createTonalGradientVisual,
  type TonalGradientStyleSelection,
  type TonalGradientProfile,
} from '../../visual/tonalGradientGenerator';
import type { InstrumentState } from '../instrument/instrumentTypes';
import {
  legacyShadingModeToVisualLayers,
  visualLayersToLegacyShadingMode,
} from '../../visual/visualLayerCompatibility';
import { selectIndexedLineageControlsAvailable } from '../instrument/selectors';
import {
  resolveAgeGradientStyle,
  resolveTrailGradientStyle,
  resolveLifecycleGradientStyle,
} from './gradientRandomizer';
import type {
  InstrumentRandomizerFocus,
  RandomizerStrategies,
  RandomizerLocks,
  VisualRandomizerOverride,
} from './randomizerTypes';

type GradientShadingMode = Extract<ShadingMode, 'age' | 'lifecycle' | 'decay'>;

type GlobalVisualRandomizerProfile = {
  shadingModes: readonly GradientShadingMode[];
  ageLengthRange?: readonly [min: number, max: number];
  ageLoop?: boolean;
};

const ANY_GLOBAL_VISUAL_PROFILE: GlobalVisualRandomizerProfile = {
  shadingModes: ['age', 'lifecycle', 'decay'],
};

const STRUCTURED_GLOBAL_VISUAL_PROFILE: GlobalVisualRandomizerProfile = {
  shadingModes: ['age', 'lifecycle'],
  ageLengthRange: STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
  ageLoop: false,
};

export function createGlobalVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  strategies: RandomizerStrategies,
  instrumentFocus: InstrumentRandomizerFocus,
  visualRandomizerOverride: VisualRandomizerOverride,
): Partial<InstrumentState> {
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

  switch (instrumentFocus) {
    case 'any':
      return createRandomVisualPatch(
        state,
        locks,
        strategies,
        ANY_GLOBAL_VISUAL_PROFILE,
      );
    case 'structured':
      return createRandomVisualPatch(
        state,
        locks,
        strategies,
        STRUCTURED_GLOBAL_VISUAL_PROFILE,
      );
  }
}

export function createSectionVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  strategies: RandomizerStrategies,
  visualRandomizerOverride: VisualRandomizerOverride,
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

  return createRandomVisualPatch(state, locks, strategies);
}

export function createLineageTonalGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  style: TonalGradientStyleSelection,
  profile: TonalGradientProfile = 'default',
): Partial<InstrumentState> {
  const visual = createTonalGradientVisual({
    style,
    profile,
    purpose: 'lineage',
  });

  return {
    ...(visual.backgroundColor === state.backgroundColor
      ? {}
      : { backgroundColor: visual.backgroundColor }),
    monoColor: visual.monoColor,
    visualLayers: legacyShadingModeToVisualLayers(visual.shadingMode),
    lineageColorEnabled: true,
    lineageMixAmount: 1,
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: visual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
  };
}

function createRandomVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  strategies: RandomizerStrategies,
  profile: GlobalVisualRandomizerProfile = ANY_GLOBAL_VISUAL_PROFILE,
): Partial<InstrumentState> {
  const backgroundColor = locks.backgroundColor
    ? state.backgroundColor
    : createRandomBackgroundColor();
  const includeBackgroundColor = !locks.backgroundColor;
  const shadingMode = locks.composition
    ? visualLayersToLegacyShadingMode(state.visualLayers)
    : pickRandomGradientShadingMode(profile.shadingModes);

  const createProfiledPatch = (visualPatch: Partial<InstrumentState>) => ({
    ...visualPatch,
    ...createGlobalVisualProfilePatch(locks, profile),
  });

  if (shadingMode === 'lifecycle') {
    return createProfiledPatch(
      createRandomLifecycleVisualPatch(
        locks,
        strategies,
        backgroundColor,
        includeBackgroundColor,
        !locks.composition,
      ),
    );
  }

  const nextShadingMode =
    !locks.composition && (shadingMode === 'age' || shadingMode === 'decay')
      ? shadingMode
      : undefined;

  return createProfiledPatch(
    createRandomIndependentGradientVisualPatch(
      locks,
      strategies,
      backgroundColor,
      includeBackgroundColor,
      nextShadingMode,
    ),
  );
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

function createRandomIndependentGradientVisualPatch(
  locks: RandomizerLocks,
  strategies: RandomizerStrategies,
  backgroundColor: string,
  includeBackgroundColor: boolean,
  shadingMode?: Extract<ShadingMode, 'age' | 'decay'>,
): Partial<InstrumentState> {
  const ageVisual = createRandomAgeGradient({
    style: resolveAgeGradientStyle(strategies),
    backgroundColor,
  });
  const trailVisual = createRandomTrailGradient({
    style: resolveTrailGradientStyle(strategies),
    backgroundColor,
  });

  return {
    ...(includeBackgroundColor ? { backgroundColor } : {}),
    ageGradientStops: ageVisual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: ageVisual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: ageVisual.ageLoop }),
    monoColor: trailVisual.monoColor,
    trailGradientStops: trailVisual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: trailVisual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: trailVisual.trailLoop }),
    ...(shadingMode
      ? { visualLayers: legacyShadingModeToVisualLayers(shadingMode) }
      : {}),
  };
}

function createRandomLifecycleVisualPatch(
  locks: RandomizerLocks,
  strategies: RandomizerStrategies,
  backgroundColor: string,
  includeBackgroundColor: boolean,
  includeShadingMode: boolean,
): Partial<InstrumentState> {
  const visual = createRandomLifecycleGradient({
    style: resolveLifecycleGradientStyle(strategies),
    backgroundColor,
  });

  return {
    ...(includeBackgroundColor ? { backgroundColor } : {}),
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    monoColor: visual.monoColor,
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: visual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
    ...(includeShadingMode
      ? { visualLayers: legacyShadingModeToVisualLayers('lifecycle') }
      : {}),
  };
}

function pickRandomGradientShadingMode(
  shadingModes: readonly GradientShadingMode[] =
    ANY_GLOBAL_VISUAL_PROFILE.shadingModes,
) {
  return choose(shadingModes);
}

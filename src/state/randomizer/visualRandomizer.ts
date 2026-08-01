import {
  STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
  type ShadingMode,
} from '../../constants/visualPresets';
import { choose, randomInteger } from '../../utilities/randomUtils';
import {
  createRandomAgeGradient,
  createRandomBackgroundColor,
} from '../../visual/ageGradientRandomizer';
import { createRandomDecayGradient } from '../../visual/decayGradientRandomizer';
import { createRandomLifecycleGradient } from '../../visual/lifecycleGradientRandomizer';
import { createRandomMonoColor } from '../../visual/monoColorRandomizer';
import {
  createTonalGradientVisual,
  type TonalGradientArchetypeSelection,
  type TonalGradientProfile,
} from '../../visual/tonalGradientGenerator';
import type { InstrumentState } from '../instrument/instrumentTypes';
import { selectIndexedLineageControlsAvailable } from '../instrument/selectors';
import {
  resolveAgeArchetype,
  resolveDecayArchetype,
  resolveLifecycleArchetype,
} from './gradientRandomizer';
import type {
  InstrumentArchetypeSelection,
  RandomizerArchetypes,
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
  archetypes: RandomizerArchetypes,
  instrumentArchetype: InstrumentArchetypeSelection,
  visualRandomizerOverride: VisualRandomizerOverride,
): Partial<InstrumentState> {
  if (
    visualRandomizerOverride === 'lineage-tonal' &&
    selectIndexedLineageControlsAvailable(state)
  ) {
    return createLineageTonalGradientPatch(
      state,
      locks,
      archetypes.tonalGradient,
      instrumentArchetype === 'structured' ? 'structured' : 'default',
    );
  }

  switch (instrumentArchetype) {
    case 'any':
      return createRandomVisualPatch(
        state,
        locks,
        archetypes,
        ANY_GLOBAL_VISUAL_PROFILE,
      );
    case 'structured':
      return createRandomVisualPatch(
        state,
        locks,
        archetypes,
        STRUCTURED_GLOBAL_VISUAL_PROFILE,
      );
  }
}

export function createSectionVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetypes: RandomizerArchetypes,
  visualRandomizerOverride: VisualRandomizerOverride,
): Partial<InstrumentState> {
  if (
    visualRandomizerOverride === 'lineage-tonal' &&
    selectIndexedLineageControlsAvailable(state)
  ) {
    return createLineageTonalGradientPatch(
      state,
      locks,
      archetypes.tonalGradient,
    );
  }

  return createRandomVisualPatch(state, locks, archetypes);
}

export function createLineageTonalGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetype: TonalGradientArchetypeSelection,
  profile: TonalGradientProfile = 'default',
): Partial<InstrumentState> {
  const visual = createTonalGradientVisual({
    archetype,
    profile,
    purpose: 'lineage',
  });

  return {
    ...(visual.backgroundColor === state.backgroundColor
      ? {}
      : { backgroundColor: visual.backgroundColor }),
    monoColor: visual.monoColor,
    shadingMode: visual.shadingMode,
    lineageColorEnabled: true,
    lineageMixAmount: 1,
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: visual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: visual.decayLoop }),
  };
}

function createRandomVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetypes: RandomizerArchetypes,
  profile: GlobalVisualRandomizerProfile = ANY_GLOBAL_VISUAL_PROFILE,
): Partial<InstrumentState> {
  const backgroundColor = locks.backgroundColor
    ? state.backgroundColor
    : createRandomBackgroundColor();
  const includeBackgroundColor = !locks.backgroundColor;
  const shadingMode = locks.shadingMode
    ? state.shadingMode
    : pickRandomGradientShadingMode(profile.shadingModes);

  const createProfiledPatch = (visualPatch: Partial<InstrumentState>) => ({
    ...visualPatch,
    ...createGlobalVisualProfilePatch(locks, profile),
  });

  if (shadingMode === 'lifecycle') {
    return createProfiledPatch(
      createRandomLifecycleVisualPatch(
        locks,
        archetypes,
        backgroundColor,
        includeBackgroundColor,
        !locks.shadingMode,
      ),
    );
  }

  const nextShadingMode =
    !locks.shadingMode && (shadingMode === 'age' || shadingMode === 'decay')
      ? shadingMode
      : undefined;

  return createProfiledPatch(
    createRandomIndependentGradientVisualPatch(
      locks,
      archetypes,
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
  archetypes: RandomizerArchetypes,
  backgroundColor: string,
  includeBackgroundColor: boolean,
  shadingMode?: Extract<ShadingMode, 'age' | 'decay'>,
): Partial<InstrumentState> {
  const ageVisual = createRandomAgeGradient({
    archetype: resolveAgeArchetype(archetypes),
    backgroundColor,
  });
  const decayVisual = createRandomDecayGradient({
    archetype: resolveDecayArchetype(archetypes),
    backgroundColor,
  });

  return {
    ...(includeBackgroundColor ? { backgroundColor } : {}),
    monoColor: createRandomMonoColor(
      backgroundColor,
      ageVisual.ageGradientStops,
    ),
    ageGradientStops: ageVisual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: ageVisual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: ageVisual.ageLoop }),
    decayAliveColor: decayVisual.decayAliveColor,
    decayGradientStops: decayVisual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: decayVisual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: decayVisual.decayLoop }),
    ...(shadingMode ? { shadingMode } : {}),
  };
}

function createRandomLifecycleVisualPatch(
  locks: RandomizerLocks,
  archetypes: RandomizerArchetypes,
  backgroundColor: string,
  includeBackgroundColor: boolean,
  includeShadingMode: boolean,
): Partial<InstrumentState> {
  const visual = createRandomLifecycleGradient({
    archetype: resolveLifecycleArchetype(archetypes),
    backgroundColor,
  });

  return {
    ...(includeBackgroundColor ? { backgroundColor } : {}),
    monoColor: createRandomMonoColor(backgroundColor, visual.ageGradientStops),
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: visual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: visual.decayLoop }),
    ...(includeShadingMode ? { shadingMode: 'lifecycle' as const } : {}),
  };
}

function pickRandomGradientShadingMode(
  shadingModes: readonly GradientShadingMode[] =
    ANY_GLOBAL_VISUAL_PROFILE.shadingModes,
) {
  return choose(shadingModes);
}

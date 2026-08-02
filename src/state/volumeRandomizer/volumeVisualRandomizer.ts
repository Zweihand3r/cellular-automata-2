import {
  STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
} from '../../constants/visualPresets';
import { choose, randomInteger } from '../../utilities/randomUtils';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
  createRandomBackgroundColor,
} from '../../visual/ageGradientRandomizer';
import { createRandomMonoColor } from '../../visual/monoColorRandomizer';
import {
  createRandomRefractoryLifecycleGradient,
  createRandomRefractoryGradient,
  createRandomRefractoryGradientStopColors,
} from '../../visual/refractoryGradientRandomizer';
import type {
  VolumeColorMode,
  VolumeInstrumentState,
} from '../volume/volumeTypes';
import type {
  VolumeAgeGradientArchetypeSelection,
  VolumeInstrumentArchetypeSelection,
  VolumeLifecycleGradientArchetypeSelection,
  VolumeRandomizerArchetypes,
  VolumeRandomizerLocks,
  VolumeRefractoryGradientArchetypeSelection,
} from './volumeRandomizerTypes';

type GradientVolumeColorMode = Exclude<VolumeColorMode, 'mono'>;

export function createRandomVolumeVisualPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  archetypes: VolumeRandomizerArchetypes,
  instrumentArchetype: VolumeInstrumentArchetypeSelection = 'any',
): Partial<VolumeInstrumentState> {
  const backgroundColor = locks.backgroundColor
    ? state.backgroundColor
    : createRandomBackgroundColor();
  const colorMode = locks.colorMode
    ? state.colorMode
    : choose(getEligibleColorModes(
        state.stateCount,
        instrumentArchetype,
      ));
  const visualPatch = colorMode === 'lifecycle'
    ? createLifecyclePatch(
        locks,
        archetypes.lifecycleGradient,
        backgroundColor,
        instrumentArchetype,
      )
    : createIndependentGradientPatch(
        locks,
        archetypes.ageGradient,
        archetypes.refractoryGradient,
        backgroundColor,
        state.stateCount,
        instrumentArchetype,
      );

  return {
    ...visualPatch,
    ...(!locks.backgroundColor ? { backgroundColor } : {}),
    ...(!locks.colorMode ? { colorMode } : {}),
  };
}

export function createRandomVolumeAgeGradientPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  archetype: VolumeAgeGradientArchetypeSelection,
): Partial<VolumeInstrumentState> {
  return createAgePatch(
    locks,
    archetype,
    state.backgroundColor,
  );
}

export function createRandomVolumeRefractoryGradientPatch(
  state: VolumeInstrumentState,
  archetype: VolumeRefractoryGradientArchetypeSelection,
): Partial<VolumeInstrumentState> {
  return createRefractoryPatch(
    archetype,
    state.backgroundColor,
    state.stateCount,
  );
}

export function createRandomVolumeLifecycleGradientPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  archetype: VolumeLifecycleGradientArchetypeSelection,
): Partial<VolumeInstrumentState> {
  return createLifecyclePatch(
    locks,
    archetype,
    state.backgroundColor,
  );
}

export function createRandomVolumeAgeGradientStopColorsPatch(
  state: VolumeInstrumentState,
): Partial<VolumeInstrumentState> {
  return {
    ageGradientStops: createRandomAgeGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.ageGradientStops,
    }),
  };
}

export function createRandomVolumeRefractoryGradientStopColorsPatch(
  state: VolumeInstrumentState,
): Partial<VolumeInstrumentState> {
  return {
    refractoryGradientStops:
      createRandomRefractoryGradientStopColors({
        aliveColor: state.refractoryAliveColor,
        backgroundColor: state.backgroundColor,
        stateCount: state.stateCount,
        stops: state.refractoryGradientStops,
      }),
  };
}

function createIndependentGradientPatch(
  locks: VolumeRandomizerLocks,
  ageArchetype: VolumeAgeGradientArchetypeSelection,
  refractoryArchetype: VolumeRefractoryGradientArchetypeSelection,
  backgroundColor: string,
  stateCount: number,
  instrumentArchetype: VolumeInstrumentArchetypeSelection,
) {
  return {
    ...createAgePatch(
      locks,
      ageArchetype,
      backgroundColor,
      instrumentArchetype,
    ),
    ...createRefractoryPatch(
      refractoryArchetype,
      backgroundColor,
      stateCount,
    ),
  };
}

function createAgePatch(
  locks: VolumeRandomizerLocks,
  archetype: VolumeAgeGradientArchetypeSelection,
  backgroundColor: string,
  instrumentArchetype: VolumeInstrumentArchetypeSelection = 'any',
) {
  const visual = createRandomAgeGradient({
    archetype: archetype === 'any' ? undefined : archetype,
    backgroundColor,
  });

  return {
    ageGradientStops: visual.ageGradientStops,
    ...(!locks.ageLength
      ? {
          ageLength: instrumentArchetype === 'structured'
            ? randomInteger(...STRUCTURED_VISUAL_AGE_LENGTH_RANGE)
            : visual.ageLength,
        }
      : {}),
    ...(!locks.ageLoop
      ? {
          ageLoop: instrumentArchetype === 'structured'
            ? false
            : visual.ageLoop,
        }
      : {}),
    liveColor: createRandomMonoColor(
      backgroundColor,
      visual.ageGradientStops,
    ),
  };
}

function createRefractoryPatch(
  archetype: VolumeRefractoryGradientArchetypeSelection,
  backgroundColor: string,
  stateCount: number,
) {
  return createRandomRefractoryGradient({
    archetype: archetype === 'any' ? undefined : archetype,
    backgroundColor,
    stateCount,
  });
}

function createLifecyclePatch(
  locks: VolumeRandomizerLocks,
  archetype: VolumeLifecycleGradientArchetypeSelection,
  backgroundColor: string,
  instrumentArchetype: VolumeInstrumentArchetypeSelection = 'any',
) {
  const visual = createRandomRefractoryLifecycleGradient({
    archetype: archetype === 'any' ? undefined : archetype,
    backgroundColor,
  });

  return {
    ageGradientStops: visual.ageGradientStops,
    ...(!locks.ageLength
      ? {
          ageLength: instrumentArchetype === 'structured'
            ? randomInteger(...STRUCTURED_VISUAL_AGE_LENGTH_RANGE)
            : visual.ageLength,
        }
      : {}),
    ...(!locks.ageLoop
      ? {
          ageLoop: instrumentArchetype === 'structured'
            ? false
            : visual.ageLoop,
        }
      : {}),
    liveColor: createRandomMonoColor(
      backgroundColor,
      visual.ageGradientStops,
    ),
    refractoryAliveColor: visual.refractoryAliveColor,
    refractoryGradientStops: visual.refractoryGradientStops,
  };
}

function getEligibleColorModes(
  stateCount: number,
  instrumentArchetype: VolumeInstrumentArchetypeSelection,
): readonly GradientVolumeColorMode[] {
  if (stateCount <= 2) {
    return ['age'];
  }

  return instrumentArchetype === 'structured'
    ? ['age', 'lifecycle']
    : ['age', 'lifecycle', 'refractory'];
}

import {
  AGE_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
} from '../../constants/visualPresets';
import {
  REFRACTORY_GRADIENT_ARCHETYPES,
} from '../../constants/volumeVisualPresets';
import {
  VOLUME_RULE_ARCHETYPES,
} from '../../simulation/volume/rules/volumeRuleRandomizer';
import {
  initialVolumeRandomizerArchetypes,
  initialVolumeSeedLockBehavior,
} from './volumeRandomizerDefaults';
import {
  normalizeVolumeRandomizerLocks,
} from './volumeRandomizerLockPolicy';
import type {
  VolumeAgeGradientArchetypeSelection,
  VolumeInstrumentArchetypeSelection,
  VolumeLifecycleGradientArchetypeSelection,
  VolumeRandomizerState,
  VolumeRandomizerStore,
  VolumeRefractoryGradientArchetypeSelection,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';
import type {
  VolumeRuleArchetypeSelection,
} from '../../simulation/volume/rules/volumeRuleRandomizer';

export function mergePersistedVolumeRandomizerState(
  persistedState: unknown,
  currentState: VolumeRandomizerStore,
): VolumeRandomizerStore {
  const persisted =
    persistedState as Partial<VolumeRandomizerState> | undefined;

  return {
    ...currentState,
    ...persisted,
    archetypes: {
      ageGradient: normalizeAgeGradientArchetype(
        persisted?.archetypes?.ageGradient,
      ),
      instrument: normalizeInstrumentArchetype(
        persisted?.archetypes?.instrument,
      ),
      lifecycleGradient: normalizeLifecycleGradientArchetype(
        persisted?.archetypes?.lifecycleGradient,
      ),
      refractoryGradient: normalizeRefractoryGradientArchetype(
        persisted?.archetypes?.refractoryGradient,
      ),
      rule: normalizeRuleArchetype(
        persisted?.archetypes?.rule,
      ),
    },
    locks: normalizeVolumeRandomizerLocks(persisted?.locks),
    seedLockBehavior: normalizeSeedLockBehavior(
      persisted?.seedLockBehavior,
    ),
  };
}

function normalizeInstrumentArchetype(
  archetype: VolumeInstrumentArchetypeSelection | undefined,
): VolumeInstrumentArchetypeSelection {
  return archetype === 'structured'
    ? archetype
    : initialVolumeRandomizerArchetypes.instrument;
}

function normalizeRuleArchetype(
  archetype: VolumeRuleArchetypeSelection | undefined,
): VolumeRuleArchetypeSelection {
  if (
    archetype !== undefined &&
    (
      archetype === 'any' ||
      VOLUME_RULE_ARCHETYPES.some(
        (option) => option.id === archetype,
      )
    )
  ) {
    return archetype;
  }

  return initialVolumeRandomizerArchetypes.rule;
}

function normalizeAgeGradientArchetype(
  archetype: VolumeAgeGradientArchetypeSelection | undefined,
): VolumeAgeGradientArchetypeSelection {
  if (
    archetype !== undefined &&
    (
      archetype === 'any' ||
      AGE_GRADIENT_ARCHETYPES.some(
        (option) => option.id === archetype,
      )
    )
  ) {
    return archetype;
  }

  return initialVolumeRandomizerArchetypes.ageGradient;
}

function normalizeRefractoryGradientArchetype(
  archetype: VolumeRefractoryGradientArchetypeSelection | undefined,
): VolumeRefractoryGradientArchetypeSelection {
  if (
    archetype !== undefined &&
    (
      archetype === 'any' ||
      REFRACTORY_GRADIENT_ARCHETYPES.some(
        (option) => option.id === archetype,
      )
    )
  ) {
    return archetype;
  }

  return initialVolumeRandomizerArchetypes.refractoryGradient;
}

function normalizeLifecycleGradientArchetype(
  archetype: VolumeLifecycleGradientArchetypeSelection | undefined,
): VolumeLifecycleGradientArchetypeSelection {
  if (
    archetype !== undefined &&
    (
      archetype === 'any' ||
      LIFECYCLE_GRADIENT_ARCHETYPES.some(
        (option) => option.id === archetype,
      )
    )
  ) {
    return archetype;
  }

  return initialVolumeRandomizerArchetypes.lifecycleGradient;
}

function normalizeSeedLockBehavior(
  behavior: VolumeSeedLockBehavior | undefined,
): VolumeSeedLockBehavior {
  return behavior === 'reapply'
    ? behavior
    : initialVolumeSeedLockBehavior;
}

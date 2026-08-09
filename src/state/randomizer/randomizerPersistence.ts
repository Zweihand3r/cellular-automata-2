import {
  REFRACTORY_GRADIENT_ARCHETYPES,
} from '../../constants/visualPresets';
import {
  isRuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';
import {
  TONAL_GRADIENT_ARCHETYPES,
  type TonalGradientArchetypeSelection,
} from '../../visual/tonalGradientGenerator';
import { normalizeRandomizerLocks } from './lockPolicy';
import {
  initialRandomizerArchetypes,
  initialRuleRandomizerMode,
  initialSeedLockBehavior,
  initialVisualRandomizerOverride,
} from './randomizerDefaults';
import type {
  InstrumentArchetypeSelection,
  RandomizerState,
  RandomizerStore,
  RefractoryGradientArchetypeSelection,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizerTypes';

export function mergePersistedRandomizerState(
  persistedState: unknown,
  currentState: RandomizerStore,
  hasMultipleLineages: boolean,
): RandomizerStore {
  const persistedRandomizerState =
    persistedState as Partial<RandomizerState> | undefined;
  const persistedArchetypes = persistedRandomizerState?.archetypes;

  return {
    ...currentState,
    ...persistedRandomizerState,
    locks: normalizeRandomizerLocks(persistedRandomizerState?.locks),
    archetypes: {
      ageGradient: persistedArchetypes?.ageGradient
        ?? initialRandomizerArchetypes.ageGradient,
      decayGradient: persistedArchetypes?.decayGradient
        ?? initialRandomizerArchetypes.decayGradient,
      instrument: normalizeInstrumentArchetype(
        persistedArchetypes?.instrument,
      ),
      lifecycleGradient: persistedArchetypes?.lifecycleGradient
        ?? initialRandomizerArchetypes.lifecycleGradient,
      refractoryGradient: normalizeRefractoryGradientArchetype(
        persistedArchetypes?.refractoryGradient,
      ),
      tonalGradient: normalizeTonalGradientArchetype(
        persistedArchetypes?.tonalGradient,
      ),
    },
    ruleMode: normalizeRuleMode(persistedRandomizerState?.ruleMode),
    seedLockBehavior: normalizeSeedLockBehavior(
      persistedRandomizerState?.seedLockBehavior,
    ),
    visualRandomizerOverride: hasMultipleLineages
      ? normalizeVisualRandomizerOverride(
          persistedRandomizerState?.visualRandomizerOverride,
        )
      : initialVisualRandomizerOverride,
  };
}

function normalizeRefractoryGradientArchetype(
  archetype: RefractoryGradientArchetypeSelection | undefined,
): RefractoryGradientArchetypeSelection {
  if (
    archetype !== undefined
    && (
      archetype === 'any'
      || REFRACTORY_GRADIENT_ARCHETYPES.some(
        (option) => option.id === archetype,
      )
    )
  ) {
    return archetype;
  }

  return initialRandomizerArchetypes.refractoryGradient;
}

function normalizeInstrumentArchetype(
  archetype: InstrumentArchetypeSelection | undefined,
): InstrumentArchetypeSelection {
  return archetype === 'structured'
    ? archetype
    : initialRandomizerArchetypes.instrument;
}

function normalizeRuleMode(value: unknown) {
  return isRuleRandomizerMode(value)
    ? value
    : initialRuleRandomizerMode;
}

function normalizeTonalGradientArchetype(
  archetype: TonalGradientArchetypeSelection | undefined,
): TonalGradientArchetypeSelection {
  if (
    archetype !== undefined &&
    (archetype === 'any' ||
      TONAL_GRADIENT_ARCHETYPES.some((option) => option.id === archetype))
  ) {
    return archetype;
  }

  return initialRandomizerArchetypes.tonalGradient;
}

function normalizeSeedLockBehavior(
  behavior: SeedLockBehavior | undefined,
): SeedLockBehavior {
  return behavior === 'reapply' ? behavior : initialSeedLockBehavior;
}

function normalizeVisualRandomizerOverride(
  override: VisualRandomizerOverride | undefined,
): VisualRandomizerOverride {
  return override === 'lineage-tonal'
    ? override
    : initialVisualRandomizerOverride;
}

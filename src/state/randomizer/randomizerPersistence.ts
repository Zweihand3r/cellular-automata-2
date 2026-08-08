import {
  REFRACTORY_GRADIENT_ARCHETYPES,
} from '../../constants/visualPresets';
import {
  MOORE8_RULE_ARCHETYPES,
} from '../../constants/rulePresets';
import {
  NATIVE_RULE_ARCHETYPES,
} from '../../simulation/rules/neighborhoodRuleRandomizer';
import {
  TONAL_GRADIENT_ARCHETYPES,
  type TonalGradientArchetypeSelection,
} from '../../visual/tonalGradientGenerator';
import { normalizeRandomizerLocks } from './lockPolicy';
import {
  initialRandomizerArchetypes,
  initialSeedLockBehavior,
  initialVisualRandomizerOverride,
} from './randomizerDefaults';
import type {
  InstrumentArchetypeSelection,
  RandomizerState,
  RandomizerStore,
  RuleArchetypeSelection,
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

  return {
    ...currentState,
    ...persistedRandomizerState,
    locks: normalizeRandomizerLocks(persistedRandomizerState?.locks),
    archetypes: {
      ...initialRandomizerArchetypes,
      ...persistedRandomizerState?.archetypes,
      instrument: normalizeInstrumentArchetype(
        persistedRandomizerState?.archetypes?.instrument,
      ),
      rule: normalizeRuleArchetype(
        persistedRandomizerState?.archetypes?.rule,
      ),
      refractoryGradient: normalizeRefractoryGradientArchetype(
        persistedRandomizerState?.archetypes?.refractoryGradient,
      ),
      tonalGradient: normalizeTonalGradientArchetype(
        persistedRandomizerState?.archetypes?.tonalGradient,
      ),
    },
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

function normalizeRuleArchetype(
  archetype: RuleArchetypeSelection | undefined,
): RuleArchetypeSelection {
  if (
    archetype !== undefined &&
    (archetype === 'any' ||
      MOORE8_RULE_ARCHETYPES.some((option) => option.id === archetype) ||
      NATIVE_RULE_ARCHETYPES.some((option) => option.id === archetype))
  ) {
    return archetype;
  }

  return initialRandomizerArchetypes.rule;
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

import {
  AGE_GRADIENT_STYLES,
  DECAY_GRADIENT_STYLES,
  LIFECYCLE_GRADIENT_STYLES,
  REFRACTORY_GRADIENT_STYLES,
} from '../../constants/visualPresets';
import { TONAL_GRADIENT_STYLES } from '../../visual/tonalGradientGenerator';
import { normalizeRandomizerLocks } from './lockPolicy';
import {
  initialRandomizerStrategies,
  initialSeedLockBehavior,
  initialVisualRandomizerOverride,
} from './randomizerDefaults';
import {
  normalizeInstrumentRandomizerFocus,
  normalizeRandomizerStyle,
  normalizeRuleRandomizerStrategy,
} from './randomizerStrategyPersistence';
import type {
  RandomizerState,
  RandomizerStore,
  RandomizerStrategies,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizerTypes';

type LegacyRandomizerSelections =
  & Omit<Partial<RandomizerStrategies>, 'rule'>
  & { rule?: unknown };

type PersistedRandomizerState =
  & Omit<Partial<RandomizerState>, 'strategies'>
  & {
    // Pre-v2 storage fields stay confined to this migration boundary.
    archetypes?: LegacyRandomizerSelections;
    ruleMode?: unknown;
    strategies?: Partial<RandomizerStrategies>;
  };

export function mergePersistedRandomizerState(
  persistedState: unknown,
  currentState: RandomizerStore,
  hasMultipleLineages: boolean,
): RandomizerStore {
  const persisted = persistedState as
    PersistedRandomizerState | undefined;
  const strategies = persisted?.strategies;
  const legacySelections = persisted?.archetypes;
  const readStrategy = <TTarget extends keyof RandomizerStrategies>(
    target: TTarget,
  ) => strategies?.[target] ?? legacySelections?.[target];

  return {
    ...currentState,
    locks: normalizeRandomizerLocks(persisted?.locks),
    strategies: {
      ageGradient: normalizeRandomizerStyle(
        readStrategy('ageGradient'),
        AGE_GRADIENT_STYLES,
        initialRandomizerStrategies.ageGradient,
      ),
      decayGradient: normalizeRandomizerStyle(
        readStrategy('decayGradient'),
        DECAY_GRADIENT_STYLES,
        initialRandomizerStrategies.decayGradient,
      ),
      instrument: normalizeInstrumentRandomizerFocus(
        readStrategy('instrument'),
      ),
      lifecycleGradient: normalizeRandomizerStyle(
        readStrategy('lifecycleGradient'),
        LIFECYCLE_GRADIENT_STYLES,
        initialRandomizerStrategies.lifecycleGradient,
      ),
      refractoryGradient: normalizeRandomizerStyle(
        readStrategy('refractoryGradient'),
        REFRACTORY_GRADIENT_STYLES,
        initialRandomizerStrategies.refractoryGradient,
      ),
      rule: normalizeRuleRandomizerStrategy(
        strategies?.rule ?? persisted?.ruleMode,
        initialRandomizerStrategies.rule,
      ),
      tonalGradient: normalizeRandomizerStyle(
        readStrategy('tonalGradient'),
        TONAL_GRADIENT_STYLES,
        initialRandomizerStrategies.tonalGradient,
      ),
    },
    seedLockBehavior: normalizeSeedLockBehavior(
      persisted?.seedLockBehavior,
    ),
    visualRandomizerOverride: hasMultipleLineages
      ? normalizeVisualRandomizerOverride(
          persisted?.visualRandomizerOverride,
        )
      : initialVisualRandomizerOverride,
  };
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

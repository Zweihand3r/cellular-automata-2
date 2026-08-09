import {
  AGE_GRADIENT_STYLES,
  LIFECYCLE_GRADIENT_STYLES,
  REFRACTORY_GRADIENT_STYLES,
} from '../../constants/visualPresets';
import {
  normalizeInstrumentRandomizerFocus,
  normalizeRandomizerStyle,
  normalizeRuleRandomizerStrategy,
} from '../randomizer/randomizerStrategyPersistence';
import {
  initialVolumeRandomizerStrategies,
  initialVolumeSeedLockBehavior,
} from './volumeRandomizerDefaults';
import {
  normalizeVolumeRandomizerLocks,
} from './volumeRandomizerLockPolicy';
import type {
  VolumeRandomizerState,
  VolumeRandomizerStore,
  VolumeRandomizerStrategies,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';

type LegacyVolumeRandomizerSelections =
  & Omit<Partial<VolumeRandomizerStrategies>, 'rule'>
  & { rule?: unknown };

type PersistedVolumeRandomizerState =
  & Omit<Partial<VolumeRandomizerState>, 'strategies'>
  & {
    // Pre-v2 storage fields stay confined to this migration boundary.
    archetypes?: LegacyVolumeRandomizerSelections;
    ruleMode?: unknown;
    strategies?: Partial<VolumeRandomizerStrategies>;
  };

export function mergePersistedVolumeRandomizerState(
  persistedState: unknown,
  currentState: VolumeRandomizerStore,
): VolumeRandomizerStore {
  const persisted = persistedState as
    PersistedVolumeRandomizerState | undefined;
  const strategies = persisted?.strategies;
  const legacySelections = persisted?.archetypes;
  const readStrategy = <
    TTarget extends keyof VolumeRandomizerStrategies,
  >(
    target: TTarget,
  ) => strategies?.[target] ?? legacySelections?.[target];

  return {
    ...currentState,
    locks: normalizeVolumeRandomizerLocks(persisted?.locks),
    strategies: {
      ageGradient: normalizeRandomizerStyle(
        readStrategy('ageGradient'),
        AGE_GRADIENT_STYLES,
        initialVolumeRandomizerStrategies.ageGradient,
      ),
      instrument: normalizeInstrumentRandomizerFocus(
        readStrategy('instrument'),
      ),
      lifecycleGradient: normalizeRandomizerStyle(
        readStrategy('lifecycleGradient'),
        LIFECYCLE_GRADIENT_STYLES,
        initialVolumeRandomizerStrategies.lifecycleGradient,
      ),
      refractoryGradient: normalizeRandomizerStyle(
        readStrategy('refractoryGradient'),
        REFRACTORY_GRADIENT_STYLES,
        initialVolumeRandomizerStrategies.refractoryGradient,
      ),
      rule: normalizeRuleRandomizerStrategy(
        strategies?.rule ?? persisted?.ruleMode,
        initialVolumeRandomizerStrategies.rule,
      ),
    },
    seedLockBehavior: normalizeSeedLockBehavior(
      persisted?.seedLockBehavior,
    ),
  };
}

function normalizeSeedLockBehavior(
  behavior: VolumeSeedLockBehavior | undefined,
): VolumeSeedLockBehavior {
  return behavior === 'reapply'
    ? behavior
    : initialVolumeSeedLockBehavior;
}

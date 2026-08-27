import {
  AGE_GRADIENT_STYLES,
  TRAIL_GRADIENT_STYLES,
  VISUAL_FAMILY_ARCHETYPES,
} from '../../constants/visualPresets';
import { TONAL_GRADIENT_STYLES } from '../../visual/tonalGradientGenerator';
import { REFRACTORY_LAYER_STYLES } from '../../visual/refractoryLayerRandomizer';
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
  & { decayGradient?: unknown; rule?: unknown };

type LegacyRandomizerLocks = Partial<RandomizerState['locks']> & {
  decayLength?: boolean;
  decayLoop?: boolean;
  shadingMode?: boolean;
};

type PersistedRandomizerState =
  & Omit<Partial<RandomizerState>, 'locks' | 'strategies'>
  & {
    // Pre-v2 storage fields stay confined to this migration boundary.
    archetypes?: LegacyRandomizerSelections;
    ruleMode?: unknown;
    locks?: LegacyRandomizerLocks;
    strategies?: Partial<RandomizerStrategies> & { decayGradient?: unknown };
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
  const readTrailStrategy = () =>
    strategies?.trailGradient
    ?? strategies?.decayGradient
    ?? legacySelections?.trailGradient
    ?? legacySelections?.decayGradient;

  return {
    ...currentState,
    locks: normalizeRandomizerLocks(persisted?.locks),
    strategies: {
      ageGradient: normalizeRandomizerStyle(
        readStrategy('ageGradient'),
        AGE_GRADIENT_STYLES,
        initialRandomizerStrategies.ageGradient,
      ),
      trailGradient: normalizeRandomizerStyle(
        readTrailStrategy(),
        TRAIL_GRADIENT_STYLES,
        initialRandomizerStrategies.trailGradient,
      ),
      instrument: normalizeInstrumentRandomizerFocus(
        readStrategy('instrument'),
      ),
      refractoryGradient: normalizeRandomizerStyle(
        readStrategy('refractoryGradient'),
        REFRACTORY_LAYER_STYLES,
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
      visualFamily: normalizeRandomizerStyle(
        readStrategy('visualFamily'),
        VISUAL_FAMILY_ARCHETYPES,
        initialRandomizerStrategies.visualFamily,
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

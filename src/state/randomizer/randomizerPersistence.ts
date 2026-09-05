import { VISUAL_FAMILY_STRATEGIES } from '../../constants/visualPresets';
import { TONAL_GRADIENT_STYLES } from '../../visual/tonalGradientGenerator';
import {
  AGE_LAYER_RANDOMIZER_STYLES,
  REFRACTORY_LAYER_RANDOMIZER_STYLES,
  TRAIL_LAYER_RANDOMIZER_STYLES,
} from '../../visual/visualLayerRandomizerContract';
import { normalizeRandomizerLocks } from './lockPolicy';
import {
  initialRandomizerStrategies,
  initialSeedLockBehavior,
  initialVisualLayerColorLinks,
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
  & Omit<
      Partial<RandomizerState>,
      'activeVisualStyle' | 'locks' | 'strategies'
    >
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
  const ageGradient = normalizeRandomizerStyle(
    readStrategy('ageGradient'),
    AGE_LAYER_RANDOMIZER_STYLES,
    initialRandomizerStrategies.ageGradient,
  );
  const refractoryGradient = normalizeRandomizerStyle(
    readStrategy('refractoryGradient'),
    REFRACTORY_LAYER_RANDOMIZER_STYLES,
    initialRandomizerStrategies.refractoryGradient,
  );
  const trailGradient = normalizeRandomizerStyle(
    readTrailStrategy(),
    TRAIL_LAYER_RANDOMIZER_STYLES,
    initialRandomizerStrategies.trailGradient,
  );

  return {
    ...currentState,
    locks: normalizeRandomizerLocks(persisted?.locks),
    strategies: {
      ageGradient,
      trailGradient,
      instrument: normalizeInstrumentRandomizerFocus(
        readStrategy('instrument'),
      ),
      refractoryGradient,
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
        VISUAL_FAMILY_STRATEGIES,
        initialRandomizerStrategies.visualFamily,
      ),
    },
    seedLockBehavior: normalizeSeedLockBehavior(
      persisted?.seedLockBehavior,
    ),
    visualLayerColorLinks: normalizeVisualLayerColorLinks(
      persisted?.visualLayerColorLinks,
    ),
    visualRandomizerOverride: hasMultipleLineages
      ? normalizeVisualRandomizerOverride(
          persisted?.visualRandomizerOverride,
        )
      : initialVisualRandomizerOverride,
  };
}

function normalizeVisualLayerColorLinks(
  colorLinks: Partial<RandomizerState['visualLayerColorLinks']> | undefined,
) {
  return {
    age: colorLinks?.age === true,
    refractory: colorLinks?.refractory === true,
    trails: colorLinks?.trails === true,
  } satisfies typeof initialVisualLayerColorLinks;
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

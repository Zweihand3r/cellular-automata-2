import { VISUAL_FAMILY_STRATEGIES } from '../../constants/visualPresets';
import { TONAL_GRADIENT_STYLES } from '../../visual/tonalGradientGenerator';
import {
  AGE_LAYER_RANDOMIZER_STYLES,
  REFRACTORY_LAYER_RANDOMIZER_STYLES,
  TRAIL_LAYER_RANDOMIZER_STYLES,
} from '../../visual/visualLayerRandomizerContract';
import { normalizeRandomizerLocks } from './lockPolicy';
import {
  initialPreferCuratedRules,
  initialRandomizerStrategies,
  initialSeedLockBehavior,
  initialVisualLayerColorLinks,
  initialVisualRandomizerOverride,
} from './randomizerDefaults';
import {
  normalizeRandomizerFocus,
  normalizeRandomizerPreference,
  normalizeRandomizerStyle,
  normalizeRuleRandomizerStrategy,
} from './randomizerStrategyPersistence';
import { INSTRUMENT_RANDOMIZER_FOCUS_SELECTIONS } from './randomizerStrategyTypes';
import type {
  RandomizerState,
  RandomizerStore,
  RandomizerStrategies,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizerTypes';

type PersistedRandomizerState =
  & Pick<
      Partial<RandomizerState>,
      | 'preferCuratedRules'
      | 'seedLockBehavior'
      | 'visualLayerColorLinks'
      | 'visualRandomizerOverride'
    >
  & {
    locks?: Partial<RandomizerState['locks']>;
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
  const readStrategy = <TTarget extends keyof RandomizerStrategies>(
    target: TTarget,
  ) => strategies?.[target];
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
    readStrategy('trailGradient'),
    TRAIL_LAYER_RANDOMIZER_STYLES,
    initialRandomizerStrategies.trailGradient,
  );

  return {
    ...currentState,
    locks: normalizeRandomizerLocks(persisted?.locks),
    strategies: {
      ageGradient,
      trailGradient,
      instrument: normalizeRandomizerFocus(
        readStrategy('instrument'),
        INSTRUMENT_RANDOMIZER_FOCUS_SELECTIONS,
        initialRandomizerStrategies.instrument,
      ),
      refractoryGradient,
      rule: normalizeRuleRandomizerStrategy(
        strategies?.rule,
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
    preferCuratedRules: normalizeRandomizerPreference(
      persisted?.preferCuratedRules,
      initialPreferCuratedRules,
    ),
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

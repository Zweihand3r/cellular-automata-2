import { VISUAL_FAMILY_STRATEGIES } from '../../constants/visualPresets';
import {
  AGE_LAYER_RANDOMIZER_STYLES,
  REFRACTORY_LAYER_RANDOMIZER_STYLES,
  TRAIL_LAYER_RANDOMIZER_STYLES,
} from '../../visual/visualLayerRandomizerContract';
import {
  normalizeRandomizerFocus,
  normalizeRandomizerPreference,
  normalizeRandomizerStyle,
  normalizeRuleRandomizerStrategy,
} from '../randomizer/randomizerStrategyPersistence';
import { VOLUME_RANDOMIZER_FOCUS_SELECTIONS } from '../randomizer/randomizerStrategyTypes';
import {
  initialVolumePreferCuratedRules,
  initialVolumeRandomizerStrategies,
  initialVolumeSeedLockBehavior,
} from './volumeRandomizerDefaults';
import { normalizeVolumeRandomizerLocks } from './volumeRandomizerLockPolicy';
import type {
  VolumeRandomizerState,
  VolumeRandomizerStore,
  VolumeRandomizerStrategies,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';

type PersistedVolumeRandomizerState = Pick<
  Partial<VolumeRandomizerState>,
  'preferCuratedRules' | 'seedLockBehavior' | 'visualLayerColorLinks'
> & {
  locks?: Partial<VolumeRandomizerState['locks']>;
  strategies?: Partial<VolumeRandomizerStrategies>;
};

export function mergePersistedVolumeRandomizerState(
  persistedState: unknown,
  currentState: VolumeRandomizerStore,
): VolumeRandomizerStore {
  const persisted = persistedState as PersistedVolumeRandomizerState | undefined;
  const strategies = persisted?.strategies;

  return {
    ...currentState,
    locks: normalizeVolumeRandomizerLocks(persisted?.locks),
    strategies: {
      ageGradient: normalizeRandomizerStyle(
        strategies?.ageGradient,
        AGE_LAYER_RANDOMIZER_STYLES,
        initialVolumeRandomizerStrategies.ageGradient,
      ),
      instrument: normalizeRandomizerFocus(
        strategies?.instrument,
        VOLUME_RANDOMIZER_FOCUS_SELECTIONS,
        initialVolumeRandomizerStrategies.instrument,
      ),
      refractoryGradient: normalizeRandomizerStyle(
        strategies?.refractoryGradient,
        REFRACTORY_LAYER_RANDOMIZER_STYLES,
        initialVolumeRandomizerStrategies.refractoryGradient,
      ),
      rule: normalizeRuleRandomizerStrategy(
        strategies?.rule,
        initialVolumeRandomizerStrategies.rule,
      ),
      trailGradient: normalizeRandomizerStyle(
        strategies?.trailGradient,
        TRAIL_LAYER_RANDOMIZER_STYLES,
        initialVolumeRandomizerStrategies.trailGradient,
      ),
      visualFamily: normalizeRandomizerStyle(
        strategies?.visualFamily,
        VISUAL_FAMILY_STRATEGIES,
        initialVolumeRandomizerStrategies.visualFamily,
      ),
    },
    preferCuratedRules: normalizeRandomizerPreference(
      persisted?.preferCuratedRules,
      initialVolumePreferCuratedRules,
    ),
    seedLockBehavior: normalizeSeedLockBehavior(persisted?.seedLockBehavior),
    visualLayerColorLinks: {
      age: persisted?.visualLayerColorLinks?.age === true,
      refractory: persisted?.visualLayerColorLinks?.refractory === true,
      trails: persisted?.visualLayerColorLinks?.trails === true,
    },
  };
}

function normalizeSeedLockBehavior(
  behavior: VolumeSeedLockBehavior | undefined,
): VolumeSeedLockBehavior {
  return behavior === 'reapply'
    ? behavior
    : initialVolumeSeedLockBehavior;
}

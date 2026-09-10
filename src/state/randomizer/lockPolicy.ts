import { initialRandomizerLocks } from './randomizerDefaults';
import type {
  RandomizerLocks,
  RandomizerLockSection,
} from './randomizerTypes';

export function normalizeRandomizerLocks(
  locks: Partial<RandomizerLocks> | undefined,
): RandomizerLocks {
  const normalizedLocks = {
    ...initialRandomizerLocks,
    ...locks,
  };

  if (normalizedLocks.seedVariant) {
    normalizedLocks.seedMode = true;
  }

  return normalizedLocks;
}

export function toggleLockWithDependencies(
  locks: RandomizerLocks,
  section: RandomizerLockSection,
): RandomizerLocks {
  const nextLocks = {
    ...locks,
    [section]: !locks[section],
  };

  if (section === 'seedVariant' && nextLocks.seedVariant) {
    nextLocks.seedMode = true;
  }

  if (section === 'seedMode' && !nextLocks.seedMode) {
    nextLocks.seedVariant = false;
  }

  return nextLocks;
}

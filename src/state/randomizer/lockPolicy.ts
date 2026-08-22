import { initialRandomizerLocks } from './randomizerDefaults';
import type {
  RandomizerLocks,
  RandomizerLockSection,
} from './randomizerTypes';

export function normalizeRandomizerLocks(
  locks: (Partial<RandomizerLocks> & {
    decayLength?: boolean;
    decayLoop?: boolean;
    shadingMode?: boolean;
  }) | undefined,
): RandomizerLocks {
  const normalizedLocks = {
    ...initialRandomizerLocks,
    ...locks,
    composition:
      locks?.composition
      ?? locks?.shadingMode
      ?? initialRandomizerLocks.composition,
    trailLength:
      locks?.trailLength
      ?? locks?.decayLength
      ?? initialRandomizerLocks.trailLength,
    trailLoop:
      locks?.trailLoop
      ?? locks?.decayLoop
      ?? initialRandomizerLocks.trailLoop,
  };

  delete (normalizedLocks as Partial<typeof normalizedLocks> & {
    decayLength?: boolean;
    decayLoop?: boolean;
    shadingMode?: boolean;
  }).shadingMode;
  delete (normalizedLocks as Partial<typeof normalizedLocks> & {
    decayLength?: boolean;
  }).decayLength;
  delete (normalizedLocks as Partial<typeof normalizedLocks> & {
    decayLoop?: boolean;
  }).decayLoop;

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

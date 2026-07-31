import { initialVolumeRandomizerLocks } from './volumeRandomizerDefaults';
import type {
  VolumeRandomizerLocks,
  VolumeRandomizerLockSection,
} from './volumeRandomizerTypes';

export function normalizeVolumeRandomizerLocks(
  locks: Partial<VolumeRandomizerLocks> | undefined,
): VolumeRandomizerLocks {
  const normalizedLocks = Object.fromEntries(
    (
      Object.keys(initialVolumeRandomizerLocks) as
      VolumeRandomizerLockSection[]
    ).map((section) => [
      section,
      typeof locks?.[section] === 'boolean'
        ? locks[section]
        : initialVolumeRandomizerLocks[section],
    ]),
  ) as VolumeRandomizerLocks;

  if (normalizedLocks.seedVariant) {
    normalizedLocks.seedMode = true;
  }

  return normalizedLocks;
}

export function toggleVolumeRandomizerLock(
  locks: VolumeRandomizerLocks,
  section: VolumeRandomizerLockSection,
): VolumeRandomizerLocks {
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

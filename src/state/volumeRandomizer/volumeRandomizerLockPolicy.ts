import { initialVolumeRandomizerLocks } from './volumeRandomizerDefaults';
import type {
  VolumeRandomizerLocks,
  VolumeRandomizerLockSection,
} from './volumeRandomizerTypes';

export function normalizeVolumeRandomizerLocks(
  locks: Partial<VolumeRandomizerLocks> | undefined,
): VolumeRandomizerLocks {
  return Object.fromEntries(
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
}

export function toggleVolumeRandomizerLock(
  locks: VolumeRandomizerLocks,
  section: VolumeRandomizerLockSection,
): VolumeRandomizerLocks {
  return {
    ...locks,
    [section]: !locks[section],
  };
}

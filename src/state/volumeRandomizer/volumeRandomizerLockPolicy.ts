import { initialVolumeRandomizerLocks } from './volumeRandomizerDefaults';
import type {
  VolumeRandomizerLocks,
  VolumeRandomizerLockSection,
} from './volumeRandomizerTypes';

export function normalizeVolumeRandomizerLocks(
  locks: Partial<VolumeRandomizerLocks> | undefined,
): VolumeRandomizerLocks {
  return {
    ...initialVolumeRandomizerLocks,
    ...locks,
  };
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

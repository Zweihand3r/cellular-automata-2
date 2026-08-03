import type {
  VolumeRandomizerArchetypes,
  VolumeRandomizerLocks,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';

export const initialVolumeRandomizerLocks: VolumeRandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  colorMode: false,
  rule: false,
  ruleNeighborhood: false,
  seed: false,
  seedAgeStamp: false,
  seedMode: false,
  seedRegion: false,
  seedVariant: false,
  visual: false,
};

export const forceUnlockedVolumeRandomizerLocks:
VolumeRandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  colorMode: false,
  rule: false,
  ruleNeighborhood: false,
  seed: false,
  seedAgeStamp: false,
  seedMode: false,
  seedRegion: false,
  seedVariant: false,
  visual: false,
};

export const initialVolumeRandomizerArchetypes:
VolumeRandomizerArchetypes = {
  ageGradient: 'any',
  instrument: 'any',
  lifecycleGradient: 'any',
  refractoryGradient: 'any',
  rule: 'any',
};

export const initialVolumeSeedLockBehavior:
VolumeSeedLockBehavior = 'keep-volume';

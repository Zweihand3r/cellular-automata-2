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
  lineages: false,
  rule: false,
  ruleNeighborhood: true,
  seed: false,
  seedAgeStamp: false,
  seedInverted: false,
  seedMode: false,
  visual: false,
  volume: false,
  volumeResolution: true,
  worldWrap: false,
};

export const forceUnlockedVolumeRandomizerLocks:
VolumeRandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  colorMode: false,
  lineages: false,
  rule: false,
  ruleNeighborhood: false,
  seed: false,
  seedAgeStamp: false,
  seedInverted: false,
  seedMode: false,
  visual: false,
  volume: false,
  volumeResolution: false,
  worldWrap: false,
};

export const initialVolumeRandomizerArchetypes:
VolumeRandomizerArchetypes = {
  ageGradient: 'any',
  instrument: 'any',
  rule: 'any',
};

export const initialVolumeSeedLockBehavior:
VolumeSeedLockBehavior = 'keep-volume';

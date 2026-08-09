import type {
  VolumeRandomizerArchetypes,
  VolumeRandomizerLocks,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';
import {
  DEFAULT_RULE_RANDOMIZER_MODE,
} from '../../simulation/rules/ruleRandomizerContract';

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
};

export const initialVolumeRuleRandomizerMode =
  DEFAULT_RULE_RANDOMIZER_MODE;
export const initialVolumeSeedLockBehavior:
VolumeSeedLockBehavior = 'keep-volume';

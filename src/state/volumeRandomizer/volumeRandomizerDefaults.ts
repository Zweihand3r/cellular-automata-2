import {
  DEFAULT_RULE_RANDOMIZER_MODE,
} from '../../simulation/rules/ruleRandomizerContract';
import type {
  VolumeRandomizerLocks,
  VolumeRandomizerStrategies,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';

export const initialVolumeRandomizerLocks: VolumeRandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  agePalette: false,
  backgroundColor: false,
  cellSizing: false,
  composition: false,
  rule: false,
  ruleNeighborhood: false,
  seed: false,
  seedAgeStamp: false,
  seedMode: false,
  seedRegion: false,
  seedVariant: false,
  trailLength: false,
  trailLoop: false,
  trailOnset: false,
  trailPalette: false,
  visual: false,
};

export const forceUnlockedVolumeRandomizerLocks: VolumeRandomizerLocks = {
  ...initialVolumeRandomizerLocks,
  ruleNeighborhood: false,
};

export const initialVolumeRandomizerStrategies: VolumeRandomizerStrategies = {
  ageGradient: 'any',
  instrument: 'any',
  refractoryGradient: 'any',
  rule: DEFAULT_RULE_RANDOMIZER_MODE,
  trailGradient: 'any',
  visualFamily: 'any',
};

export const initialVolumePreferCuratedRules = true;

export const initialVolumeSeedLockBehavior: VolumeSeedLockBehavior =
  'keep-volume';

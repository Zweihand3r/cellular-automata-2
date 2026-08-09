import type {
  RandomizerStrategies,
  RandomizerLocks,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizerTypes';
import {
  DEFAULT_RULE_RANDOMIZER_MODE,
} from '../../simulation/rules/ruleRandomizerContract';

export const initialRandomizerLocks: RandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  decayLength: false,
  decayLoop: false,
  rule: false,
  ruleNeighborhood: true,
  seed: false,
  seedAgeStamp: false,
  seedMode: false,
  seedRegion: false,
  seedVariant: false,
  shadingMode: false,
  visual: false,
};

export const forceUnlockedRandomizerLocks: RandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  decayLength: false,
  decayLoop: false,
  rule: false,
  ruleNeighborhood: false,
  seed: false,
  seedAgeStamp: false,
  seedMode: false,
  seedRegion: false,
  seedVariant: false,
  shadingMode: false,
  visual: false,
};

export const initialRandomizerStrategies: RandomizerStrategies = {
  ageGradient: 'any',
  decayGradient: 'any',
  instrument: 'any',
  lifecycleGradient: 'any',
  refractoryGradient: 'any',
  rule: DEFAULT_RULE_RANDOMIZER_MODE,
  tonalGradient: 'any',
};

export const initialSeedLockBehavior: SeedLockBehavior = 'keep-grid';
export const initialVisualRandomizerOverride: VisualRandomizerOverride = 'none';

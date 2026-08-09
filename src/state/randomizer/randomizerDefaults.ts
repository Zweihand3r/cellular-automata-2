import type {
  RandomizerArchetypes,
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

export const initialRandomizerArchetypes: RandomizerArchetypes = {
  instrument: 'any',
  ageGradient: 'any',
  decayGradient: 'any',
  lifecycleGradient: 'any',
  refractoryGradient: 'any',
  tonalGradient: 'any',
};

export const initialRuleRandomizerMode = DEFAULT_RULE_RANDOMIZER_MODE;
export const initialSeedLockBehavior: SeedLockBehavior = 'keep-grid';
export const initialVisualRandomizerOverride: VisualRandomizerOverride = 'none';

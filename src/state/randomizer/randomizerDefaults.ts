import type {
  RandomizerStrategies,
  RandomizerLocks,
  SeedLockBehavior,
  VisualLayerColorLinks,
  VisualRandomizerOverride,
} from './randomizerTypes';
import {
  DEFAULT_RULE_RANDOMIZER_MODE,
} from '../../simulation/rules/ruleRandomizerContract';

export const initialRandomizerLocks: RandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  cellSizing: false,
  surfaceHeights: false,
  trailLength: false,
  trailLoop: false,
  trailOnset: false,
  rule: false,
  regionLayout: false,
  regionBRule: false,
  ruleNeighborhood: true,
  seed: false,
  seedAgeStamp: false,
  seedMode: false,
  seedRegion: false,
  seedVariant: false,
  composition: false,
  visual: false,
};

export const forceUnlockedRandomizerLocks: RandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  cellSizing: false,
  surfaceHeights: false,
  trailLength: false,
  trailLoop: false,
  trailOnset: false,
  rule: false,
  regionLayout: false,
  regionBRule: false,
  ruleNeighborhood: false,
  seed: false,
  seedAgeStamp: false,
  seedMode: false,
  seedRegion: false,
  seedVariant: false,
  composition: false,
  visual: false,
};

export const initialRandomizerStrategies: RandomizerStrategies = {
  ageGradient: 'any',
  trailGradient: 'any',
  instrument: 'any',
  refractoryGradient: 'any',
  rule: DEFAULT_RULE_RANDOMIZER_MODE,
  tonalGradient: 'any',
  visualFamily: 'any',
};

export const initialPreferCuratedRules = true;
export const initialSeedLockBehavior: SeedLockBehavior = 'keep-grid';
export const initialVisualLayerColorLinks: VisualLayerColorLinks = {
  age: false,
  refractory: false,
  trails: false,
};
export const initialVisualRandomizerOverride: VisualRandomizerOverride = 'none';

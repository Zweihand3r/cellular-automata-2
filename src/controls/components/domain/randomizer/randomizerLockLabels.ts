import type { RandomizerLockSection } from '../../../../state/useRandomizerStore';

export const RANDOMIZER_LOCK_LABELS = {
  ageLength: 'age length',
  ageLoop: 'age loop',
  backgroundColor: 'background color',
  cellSizing: 'cell sizing',
  composition: 'visual composition',
  regionBRule: 'Region B rule',
  regionLayout: 'region layout',
  rule: 'rule randomizer',
  ruleNeighborhood: 'rule neighborhood',
  seed: 'seed randomizer',
  seedAgeStamp: 'seed age stamp',
  seedMode: 'seed mode',
  seedRegion: 'seed area',
  seedVariant: 'seed variant',
  surfaceHeights: 'heights',
  trailLength: 'Trails length',
  trailLoop: 'Trails loop',
  trailOnset: 'Trails onset',
  visual: 'visual randomizer',
} as const satisfies Record<RandomizerLockSection, string>;

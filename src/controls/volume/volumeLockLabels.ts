import type {
  VolumeRandomizerLockSection,
} from '../../state/useVolumeRandomizerStore';

export const VOLUME_LOCK_LABELS:
Record<VolumeRandomizerLockSection, string> = {
  ageLength: 'age length',
  ageLoop: 'age loop',
  agePalette: 'age palette',
  backgroundColor: 'background color',
  cellSizing: 'cell sizing',
  composition: 'composition',
  rule: 'rule randomizer',
  ruleNeighborhood: 'rule neighborhood',
  seed: 'seed randomizer',
  seedAgeStamp: 'seed age stamp',
  seedMode: 'seed mode',
  seedRegion: 'seed area',
  seedVariant: 'seed variant',
  trailLength: 'trails length',
  trailLoop: 'trails loop',
  trailOnset: 'trails onset',
  trailPalette: 'trails palette',
  visual: 'visual randomizer',
};

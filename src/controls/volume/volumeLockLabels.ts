import type {
  VolumeRandomizerLockSection,
} from '../../state/useVolumeRandomizerStore';

export const VOLUME_LOCK_LABELS:
Record<VolumeRandomizerLockSection, string> = {
  ageLength: 'age length',
  ageLoop: 'age loop',
  backgroundColor: 'background color',
  colorMode: 'shading mode',
  rule: 'rule randomizer',
  ruleNeighborhood: 'rule neighborhood',
  seed: 'seed randomizer',
  seedAgeStamp: 'seed age stamp',
  seedMode: 'seed mode',
  seedRegion: 'seed area',
  seedVariant: 'seed variant',
  visual: 'visual randomizer',
};

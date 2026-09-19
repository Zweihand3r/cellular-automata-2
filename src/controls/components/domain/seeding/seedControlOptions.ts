import {
  SEED_PATTERNS,
} from '../../../../simulation/seeding/seedPatterns';
import {
  VOLUME_SEED_PATTERN_OPTIONS,
} from '../../../../simulation/volume/seeding/volumeSeedPatterns';

export const SEED_MODE_OPTIONS = [
  ...SEED_PATTERNS.map((seedPattern) => ({
    value: seedPattern.id,
    label: seedPattern.name,
  })),
  { value: 'fixed', label: 'Fixed' },
  { value: 'image', label: 'Image' },
];

export const VOLUME_SEED_PATTERN_SHORT_OPTIONS =
  VOLUME_SEED_PATTERN_OPTIONS.map((option) => ({
    ...option,
    label: option.value === 'plane-bands' ? 'Planes' : option.label,
  }));

export const VOLUME_SEED_TOOLBAR_OPTIONS =
  VOLUME_SEED_PATTERN_OPTIONS.map((option) => ({
    ...option,
    triggerLabel: option.value === 'plane-bands' ? 'Planes' : option.label,
  }));

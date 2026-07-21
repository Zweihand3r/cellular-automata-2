export const SEED_AGE_STAMP_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'random', label: 'Random' },
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'vertical', label: 'Vertical' },
  { value: 'diagonal', label: 'Diagonal' },
  { value: 'radial', label: 'Radial' },
] as const;

export type SeedAgeStampMode = (typeof SEED_AGE_STAMP_OPTIONS)[number]['value'];

export const DEFAULT_SEED_AGE_STAMP_MODE: SeedAgeStampMode = 'none';

export type SeedLineageStampMode = 'all' | 'selected';

export const DEFAULT_SEED_LINEAGE_STAMP_MODE: SeedLineageStampMode = 'all';

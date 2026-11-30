export const SEED_AGE_STAMP_OPTIONS = [
  { value: 'none', label: 'None' },
  // Per-cell noise, saved as `random`, as the Noise seed mode at Scale 1.
  { value: 'random', label: 'Noise' },
  { value: 'smooth-noise', label: 'Smooth noise' },
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'vertical', label: 'Vertical' },
  { value: 'diagonal', label: 'Diagonal' },
  { value: 'radial', label: 'Radial' },
  { value: 'angular', label: 'Angular' },
  { value: 'pattern', label: 'Follow mode' },
] as const;

export const SEED_AGE_STAMP_MODES = SEED_AGE_STAMP_OPTIONS.map(
  (option) => option.value,
);

export type SeedAgeStampMode = (typeof SEED_AGE_STAMP_OPTIONS)[number]['value'];

export const DEFAULT_SEED_AGE_STAMP_MODE: SeedAgeStampMode = 'none';

// Shapes an age stamp's 0-1 ramp before it becomes Age. Reverse runs it the
// other way, Repeats tiles it across the area, and Range is the percentage of
// the Age span it covers from newborn. The default leaves the ramp unchanged.
export type SeedAgeStampRamp = {
  range: number;
  repeats: number;
  reverse: boolean;
};

export const DEFAULT_SEED_AGE_STAMP_RAMP: SeedAgeStampRamp = {
  range: 100,
  repeats: 1,
  reverse: false,
};

export const SEED_AGE_STAMP_REPEATS_RANGE = [1, 16] as const;
export const SEED_AGE_STAMP_RANGE_RANGE = [1, 100] as const;

export type SeedLineageStampMode = 'all' | 'selected';

export const DEFAULT_SEED_LINEAGE_STAMP_MODE: SeedLineageStampMode = 'all';

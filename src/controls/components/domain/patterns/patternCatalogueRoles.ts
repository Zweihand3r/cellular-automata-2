export type PatternCatalogueRole =
  | 'browse'
  | 'seed'
  | 'seed-designer'
  | 'brush'
  | 'brush-designer';

export const PATTERN_CATALOGUE_ROLE_OPTIONS = [
  { label: 'Browse', value: 'browse' },
  { label: 'Seed', value: 'seed' },
  { label: 'Seed Designer', value: 'seed-designer' },
  { label: 'Brush', value: 'brush' },
  { label: 'Brush Designer', value: 'brush-designer' },
] as const;

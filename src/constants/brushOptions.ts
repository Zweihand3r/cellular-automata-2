import type { BrushStampMode } from '../simulation/brush/brushTypes';

export const BRUSH_TIP_OPTIONS = [
  { value: 'square', label: 'Square' },
  { value: 'diamond', label: 'Diamond' },
  { value: 'circle', label: 'Circle' },
  { value: 'custom', label: 'Procedural' },
  { value: 'pattern', label: 'Pattern' },
] as const;

export const BRUSH_STAMP_MODE_OPTIONS: readonly {
  label: string;
  value: BrushStampMode;
}[] = [
  { value: 'alive', label: 'Alive' },
  { value: 'trail', label: 'Trails' },
  { value: 'refractory', label: 'Refractory' },
];

export const DEFAULT_BRUSH_STAMP_MODE: BrushStampMode = 'alive';
export const DEFAULT_BRUSH_AGE_STEP = 1;
export const DEFAULT_BRUSH_TRAIL_STEP = 1;
export const DEFAULT_BRUSH_REFRACTORY_STATE = 1;

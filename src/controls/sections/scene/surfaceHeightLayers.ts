import type { CellSizingLayerId } from '../../../constants/cellSizing';
import {
  MAX_CELL_HEIGHT,
  MIN_CELL_HEIGHT,
} from '../../../constants/surface';
import type { CellMotionRange } from '../../components/domain/visual/cellMotionCurve';

export const SURFACE_HEIGHT_RANGE: CellMotionRange = {
  min: MIN_CELL_HEIGHT,
  max: MAX_CELL_HEIGHT,
  step: 0.25,
  suffix: ' cells',
  label: 'height',
  kind: 'height',
};

export const SURFACE_HEIGHT_LAYERS = ['living', 'refractory', 'trails'] as const;

export const SURFACE_HEIGHT_LAYER_LABELS = {
  living: 'Living cells',
  refractory: 'Refractory',
  trails: 'Trails',
} satisfies Record<CellSizingLayerId, string>;

import type { BrushMaskData, BrushShape } from '../../brush/brushTypes';
import type { AutomataEngine } from '../AutomataEngine';
import type { BrushMode } from '../engineTypes';

export type BrushApplicationMode = 'stroke' | 'continuous';

export type BrushCell = {
  x: number;
  y: number;
};

export type ContinuousBrushCell = BrushCell & {
  mode: BrushMode;
};

export type EngineControlsSnapshot = {
  isPlaying: boolean;
  speed: number;
};

export type MutableValueRef<T> = {
  current: T;
};

export type EngineRef = MutableValueRef<AutomataEngine | null>;

export type BrushStateRefs = {
  brushEnabledRef: MutableValueRef<boolean>;
  brushApplicationModeRef: MutableValueRef<BrushApplicationMode>;
  brushShapeRef: MutableValueRef<BrushShape>;
  customBrushMaskRef: MutableValueRef<BrushMaskData | null>;
  previewVisibleRef: MutableValueRef<boolean>;
  brushSizeRef: MutableValueRef<number>;
  selectedLineageIdRef: MutableValueRef<number>;
  hoveredBrushCellRef: MutableValueRef<BrushCell | null>;
};

import type {
  BrushMaskData,
  BrushShape,
  BrushStampPayload,
} from '../../brush/brushTypes';
import type { AutomataEngine } from '../AutomataEngine';
import type { BrushOperation } from '../engineTypes';

export type BrushApplicationMode = 'stroke' | 'continuous';

export type BrushCell = {
  x: number;
  y: number;
};

export type ContinuousBrushCell = BrushCell & {
  operation: BrushOperation;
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
  brushStampPayloadRef: MutableValueRef<BrushStampPayload | null>;
  brushShapeRef: MutableValueRef<BrushShape>;
  customBrushMaskRef: MutableValueRef<BrushMaskData | null>;
  previewVisibleRef: MutableValueRef<boolean>;
  brushSizeRef: MutableValueRef<number>;
  selectedLineageIdRef: MutableValueRef<number>;
  hoveredBrushCellRef: MutableValueRef<BrushCell | null>;
};

import type {
  BrushMaskData,
  BrushShape,
  BrushStampPayload,
} from '../../brush/brushTypes';
import type { AutomataEngine } from '../AutomataEngine';
import type { BrushOperation } from '../engineTypes';

export type BrushApplicationMode = 'stroke' | 'continuous';

/** Transient client coordinates for selection UI, not grid-local geometry. */
export type SelectionContextMenuPoint = { x: number; y: number };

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
  brushApplicationModeRef: MutableValueRef<BrushApplicationMode>;
  brushStampPayloadRef: MutableValueRef<BrushStampPayload | null>;
  brushShapeRef: MutableValueRef<BrushShape>;
  brushMaskRef: MutableValueRef<BrushMaskData | null>;
  previewVisibleRef: MutableValueRef<boolean>;
  brushSizeRef: MutableValueRef<number>;
  selectedLineageIdRef: MutableValueRef<number>;
  hoveredBrushCellRef: MutableValueRef<BrushCell | null>;
};

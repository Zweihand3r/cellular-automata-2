import type { DisplayMode } from '../../../constants/displayModes';
import type { BrushStampPayload } from '../../brush/brushTypes';
import type { BrushOperation, ViewportPoint } from '../engineTypes';
import type {
  BrushCell,
  BrushStateRefs,
  ContinuousBrushCell,
  EngineRef,
  MutableValueRef,
} from './engineHookTypes';
import { updatePreviewOverlay } from './enginePreview';

export type AttachEnginePointerInputOptions = BrushStateRefs & {
  canvas: HTMLCanvasElement;
  displayModeRef: MutableValueRef<DisplayMode>;
  engineRef: EngineRef;
  viewportZoomRef: MutableValueRef<number>;
};

export type EnginePointerInputBinding = {
  applyContinuousBrush: () => boolean;
  detach: () => void;
};

export function attachEnginePointerInput({
  canvas,
  displayModeRef,
  engineRef,
  viewportZoomRef,
  brushEnabledRef,
  brushApplicationModeRef,
  brushStampPayloadRef,
  brushShapeRef,
  customBrushMaskRef,
  previewVisibleRef,
  brushSizeRef,
  selectedLineageIdRef,
  hoveredBrushCellRef,
}: AttachEnginePointerInputOptions): EnginePointerInputBinding {
  let lastPaintedCellKey: string | null = null;
  let activeBrushOperation: BrushOperation = 'paint';
  let activeContinuousBrush: ContinuousBrushCell | null = null;
  let activePanPointerId: number | null = null;
  let lastPanPoint: { x: number; y: number } | null = null;

  const getViewportPointFromPointer = (
    event: Pick<MouseEvent, 'clientX' | 'clientY'>,
  ): ViewportPoint | null => {
    const rect = canvas.getBoundingClientRect();

    if (rect.width <= 0 || rect.height <= 0) {
      return null;
    }

    const pointerX = (event.clientX - rect.left) / rect.width;
    const pointerY = (event.clientY - rect.top) / rect.height;

    if (pointerX < 0 || pointerX > 1 || pointerY < 0 || pointerY > 1) {
      return null;
    }

    return {
      x: pointerX,
      y: 1 - pointerY,
    };
  };

  const getBrushCellFromPointer = (event: PointerEvent): BrushCell | null => {
    const engine = engineRef.current;
    const viewportPoint = getViewportPointFromPointer(event);

    if (!engine || !viewportPoint) {
      return null;
    }

    return engine.getCellFromViewportPoint(viewportPoint);
  };

  const setHoveredBrushCell = (cell: BrushCell | null) => {
    hoveredBrushCellRef.current = cell;
    updatePreviewOverlay(
      engineRef.current,
      brushEnabledRef.current,
      previewVisibleRef.current,
      cell,
      brushSizeRef.current,
      brushShapeRef.current,
      customBrushMaskRef.current,
    );
  };

  const paintBrushCell = (
    cell: BrushCell,
    operation: BrushOperation,
    force = false,
  ) => {
    const engine = engineRef.current;

    if (!engine || !brushEnabledRef.current) {
      return false;
    }

    const stampPayload = brushStampPayloadRef.current;

    if (operation === 'paint' && !stampPayload) {
      return false;
    }

    const maskKey = brushShapeRef.current === 'custom'
      ? customBrushMaskRef.current?.key ?? 'none'
      : 'primitive';
    const lineageId = operation === 'paint' ? selectedLineageIdRef.current : 0;
    const payloadKey = operation === 'paint' && stampPayload
      ? createStampPayloadKey(stampPayload)
      : 'none';
    const cellKey = `${cell.x}:${cell.y}:${brushSizeRef.current}:${brushShapeRef.current}:${maskKey}:${operation}:${lineageId}:${payloadKey}`;

    if (!force && cellKey === lastPaintedCellKey) {
      return false;
    }

    lastPaintedCellKey = cellKey;
    const stampBase = {
      lineageId,
      shape: brushShapeRef.current,
      mask: brushShapeRef.current === 'custom' ? customBrushMaskRef.current : null,
      x: cell.x,
      y: cell.y,
      size: brushSizeRef.current,
    };

    return operation === 'paint' && stampPayload
      ? engine.paintBrush({
          ...stampBase,
          operation,
          payload: stampPayload,
        })
      : engine.paintBrush({
          ...stampBase,
          operation: 'erase',
          payload: null,
        });
  };

  const applyContinuousBrush = () => {
    if (brushApplicationModeRef.current !== 'continuous' || !activeContinuousBrush) {
      return false;
    }

    return paintBrushCell(
      activeContinuousBrush,
      activeContinuousBrush.operation,
      true,
    );
  };

  const startPan = (event: PointerEvent) => {
    event.preventDefault();
    activePanPointerId = event.pointerId;
    lastPanPoint = {
      x: event.clientX,
      y: event.clientY,
    };
    setHoveredBrushCell(null);
    canvas.classList.add('is-view-panning');
    canvas.setPointerCapture(event.pointerId);
  };

  const handlePointerDown = (event: PointerEvent) => {
    if (displayModeRef.current === 'planet') {
      return;
    }

    if (
      event.button === 1 ||
      (event.button === 0 && !brushEnabledRef.current && viewportZoomRef.current > 1)
    ) {
      if (!getBrushCellFromPointer(event)) {
        return;
      }

      startPan(event);
      return;
    }

    if (!brushEnabledRef.current || (event.button !== 0 && event.button !== 2)) {
      return;
    }

    event.preventDefault();
    activeBrushOperation = event.button === 2 ? 'erase' : 'paint';
    lastPaintedCellKey = null;
    canvas.setPointerCapture(event.pointerId);
    const cell = getBrushCellFromPointer(event);

    setHoveredBrushCell(cell);

    if (!cell) {
      return;
    }

    activeContinuousBrush = {
      ...cell,
      operation: activeBrushOperation,
    };
    paintBrushCell(
      cell,
      activeBrushOperation,
      brushApplicationModeRef.current === 'continuous',
    );
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (activePanPointerId === event.pointerId && lastPanPoint) {
      const engine = engineRef.current;
      const rect = canvas.getBoundingClientRect();

      event.preventDefault();

      if (engine && rect.width > 0 && rect.height > 0) {
        engine.panViewportBy({
          x: (event.clientX - lastPanPoint.x) / rect.width,
          y: -(event.clientY - lastPanPoint.y) / rect.height,
        });
      }

      lastPanPoint = {
        x: event.clientX,
        y: event.clientY,
      };
      return;
    }

    if (!brushEnabledRef.current) {
      return;
    }

    const cell = getBrushCellFromPointer(event);

    setHoveredBrushCell(cell);

    if ((event.buttons & 3) === 0) {
      return;
    }

    event.preventDefault();

    if (!cell) {
      return;
    }

    activeContinuousBrush = {
      ...cell,
      operation: activeBrushOperation,
    };
    paintBrushCell(
      cell,
      activeBrushOperation,
      brushApplicationModeRef.current === 'continuous',
    );
  };

  const handlePointerEnd = (event: PointerEvent) => {
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }

    lastPaintedCellKey = null;
    activeContinuousBrush = null;

    if (activePanPointerId === event.pointerId) {
      activePanPointerId = null;
      lastPanPoint = null;
      canvas.classList.remove('is-view-panning');
    }
  };

  const handlePointerLeave = () => {
    setHoveredBrushCell(null);
  };

  const handleContextMenu = (event: MouseEvent) => {
    if (displayModeRef.current === 'planet') {
      event.preventDefault();
      return;
    }

    if (!brushEnabledRef.current) {
      return;
    }

    event.preventDefault();
  };

  const handleAuxClick = (event: MouseEvent) => {
    if (event.button === 1) {
      event.preventDefault();
    }
  };

  const handleWheel = (event: WheelEvent) => {
    if (displayModeRef.current === 'planet') {
      return;
    }

    if (event.shiftKey) {
      return;
    }

    if (brushEnabledRef.current) {
      return;
    }

    const viewportPoint = getViewportPointFromPointer(event);

    if (!viewportPoint) {
      return;
    }

    event.preventDefault();
    engineRef.current?.zoomViewportAt(viewportPoint, event.deltaY < 0 ? 1 : -1);
  };

  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerEnd);
  canvas.addEventListener('pointercancel', handlePointerEnd);
  canvas.addEventListener('pointerleave', handlePointerLeave);
  canvas.addEventListener('contextmenu', handleContextMenu);
  canvas.addEventListener('auxclick', handleAuxClick);
  canvas.addEventListener('wheel', handleWheel, { passive: false });

  return {
    applyContinuousBrush,
    detach: () => {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerEnd);
      canvas.removeEventListener('pointercancel', handlePointerEnd);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      canvas.removeEventListener('auxclick', handleAuxClick);
      canvas.removeEventListener('wheel', handleWheel);
      canvas.classList.remove('is-view-panning');
    },
  };
}

function createStampPayloadKey(payload: BrushStampPayload) {
  return payload.mode === 'refractory'
    ? `${payload.mode}:${payload.phase}:${payload.refractoryState}`
    : `${payload.mode}:${payload.phase}`;
}

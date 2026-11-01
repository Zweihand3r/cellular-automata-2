import type { DisplayMode } from '../../../constants/displayModes';
import type { CanvasTool } from '../../../constants/canvasTools';
import { SELECTION_RESIZE_HANDLE_HIT_PADDING_PX } from '../../../constants/selection';
import type { BrushStampPayload } from '../../brush/brushTypes';
import type { BrushOperation, ViewportPoint } from '../engineTypes';
import type {
  BrushCell,
  BrushStateRefs,
  ContinuousBrushCell,
  EngineRef,
  MutableValueRef,
  SelectionContextMenuPoint,
} from './engineHookTypes';
import { updatePreviewOverlay } from './enginePreview';
import { getSelectionResizeHandleGeometry } from '../../selection/selectionResizeHandle';
import {
  createGridRect,
  equalGridRects,
  moveGridRect,
  resizeGridRect,
  type GridRect,
} from '../../selection/gridSelection';

export type AttachEnginePointerInputOptions = BrushStateRefs & {
  canvas: HTMLCanvasElement;
  displayModeRef: MutableValueRef<DisplayMode>;
  seedPreviewVisibleRef: MutableValueRef<boolean>;
  engineRef: EngineRef;
  viewportZoomRef: MutableValueRef<number>;
  activeCanvasToolRef: MutableValueRef<CanvasTool>;
  selectionBoundsRef: MutableValueRef<GridRect | null>;
  onSelectionBoundsChange: (bounds: GridRect | null) => void;
  onSelectionContextMenu?: (point: SelectionContextMenuPoint) => void;
};

export type EnginePointerInputBinding = {
  applyContinuousBrush: () => boolean;
  resetInteraction: () => void;
  detach: () => void;
};

export function attachEnginePointerInput({
  canvas,
  displayModeRef,
  seedPreviewVisibleRef,
  engineRef,
  viewportZoomRef,
  brushApplicationModeRef,
  brushStampPayloadRef,
  brushShapeRef,
  brushMaskRef,
  previewVisibleRef,
  brushSizeRef,
  selectedLineageIdRef,
  hoveredBrushCellRef,
  activeCanvasToolRef,
  selectionBoundsRef,
  onSelectionBoundsChange,
  onSelectionContextMenu,
}: AttachEnginePointerInputOptions): EnginePointerInputBinding {
  let lastPaintedCellKey: string | null = null;
  let activeBrushOperation: BrushOperation = 'paint';
  let activeContinuousBrush: ContinuousBrushCell | null = null;
  let activeBrushPointerId: number | null = null;
  let activePanPointerId: number | null = null;
  let lastPanPoint: { x: number; y: number } | null = null;
  let selectionGesture: {
    pointerId: number;
    anchor: BrushCell;
    previousBounds: GridRect | null;
    mode: 'create' | 'move' | 'resize';
    columns: number;
    rows: number;
  } | null = null;

  const setSelectionBounds = (bounds: GridRect | null) => {
    if (equalGridRects(selectionBoundsRef.current, bounds)) {
      return;
    }

    selectionBoundsRef.current = bounds;
    engineRef.current?.setSelectionBounds(bounds);
    onSelectionBoundsChange(bounds);
  };

  const endSelectionGesture = () => {
    const pointerId = selectionGesture?.pointerId;
    selectionGesture = null;
    canvas.classList.remove('is-selection-moving', 'is-selection-resizing');
    if (pointerId !== undefined && canvas.hasPointerCapture(pointerId)) {
      canvas.releasePointerCapture(pointerId);
    }
  };

  const getViewportPointFromPointer = (
    event: Pick<MouseEvent, 'clientX' | 'clientY'>,
    clampToGrid = false,
  ): ViewportPoint | null => {
    const rect = canvas.getBoundingClientRect();

    if (rect.width <= 0 || rect.height <= 0) {
      return null;
    }

    const pointerX = (event.clientX - rect.left) / rect.width;
    const pointerY = (event.clientY - rect.top) / rect.height;

    if (!clampToGrid && (pointerX < 0 || pointerX > 1 || pointerY < 0 || pointerY > 1)) {
      return null;
    }

    return {
      x: pointerX,
      y: 1 - pointerY,
    };
  };

  const getBrushCellFromPointer = (
    event: Pick<MouseEvent, 'clientX' | 'clientY'>,
    clampToGrid = false,
  ): BrushCell | null => {
    const engine = engineRef.current;
    const viewportPoint = getViewportPointFromPointer(event, clampToGrid);

    if (!engine || !viewportPoint) {
      return null;
    }

    return engine.getCellFromViewportPoint(viewportPoint, clampToGrid);
  };

  const getSelectionHitFromPointer = (
    event: Pick<MouseEvent, 'clientX' | 'clientY'>,
  ): 'move' | 'resize' | null => {
    const engine = engineRef.current;
    const bounds = selectionBoundsRef.current;

    if (seedPreviewVisibleRef.current || activeCanvasToolRef.current !== 'selection' || displayModeRef.current !== 'flat'
      || !engine || !bounds || !getViewportPointFromPointer(event)) {
      return null;
    }

    const rect = canvas.getBoundingClientRect();
    const topLeft = engine.getViewportPointFromGridPoint({
      x: bounds.x,
      y: bounds.y + bounds.height,
    });
    const bottomRight = engine.getViewportPointFromGridPoint({
      x: bounds.x + bounds.width,
      y: bounds.y,
    });
    const left = rect.left + topLeft.x * rect.width;
    const top = rect.top + (1 - topLeft.y) * rect.height;
    const right = rect.left + bottomRight.x * rect.width;
    const bottom = rect.top + (1 - bottomRight.y) * rect.height;
    const padding = SELECTION_RESIZE_HANDLE_HIT_PADDING_PX;
    const handle = getSelectionResizeHandleGeometry(right - left, bottom - top);
    const reach = handle.inset + handle.size + padding;

    if (event.clientX >= right - reach && event.clientX <= right + padding
      && event.clientY >= bottom - reach && event.clientY <= bottom + padding) {
      return 'resize';
    }

    return event.clientX >= left && event.clientX <= right
      && event.clientY >= top && event.clientY <= bottom ? 'move' : null;
  };

  const updateSelectionHover = (event: Pick<MouseEvent, 'clientX' | 'clientY'> | null) => {
    const hit = event ? getSelectionHitFromPointer(event) : null;
    canvas.classList.toggle('is-selection-movable', hit === 'move');
    canvas.classList.toggle('is-selection-resizable', hit === 'resize');
    engineRef.current?.setSelectionHandleVisible(hit !== null);
    return hit;
  };

  const setHoveredBrushCell = (cell: BrushCell | null) => {
    hoveredBrushCellRef.current = cell;
    updatePreviewOverlay(
      engineRef.current,
      activeCanvasToolRef.current === 'brush',
      previewVisibleRef.current,
      cell,
      brushSizeRef.current,
      brushShapeRef.current,
      brushMaskRef.current,
    );
  };

  const paintBrushCell = (
    cell: BrushCell,
    operation: BrushOperation,
    force = false,
  ) => {
    const engine = engineRef.current;

    if (!engine || activeCanvasToolRef.current !== 'brush') {
      return false;
    }

    const stampPayload = brushStampPayloadRef.current;

    if (operation === 'paint' && !stampPayload) {
      return false;
    }

    const maskKey = brushMaskRef.current?.key ?? 'primitive';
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
      mask: brushMaskRef.current,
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
    updateSelectionHover(null);
    canvas.classList.add('is-view-panning');
    canvas.setPointerCapture(event.pointerId);
  };

  const handlePointerDown = (event: PointerEvent) => {
    if (seedPreviewVisibleRef.current) {
      if ((event.button === 0 || event.button === 1) && getViewportPointFromPointer(event)) {
        event.preventDefault();
        startPan(event);
      }
      return;
    }
    if (displayModeRef.current !== 'flat') {
      return;
    }

    if (selectionGesture || activePanPointerId !== null || activeBrushPointerId !== null) {
      return;
    }

    if (event.button === 0 && activeCanvasToolRef.current === 'selection') {
      const engine = engineRef.current;
      const hit = getSelectionHitFromPointer(event);
      const cell = getBrushCellFromPointer(event, hit === 'resize');

      if (!engine || !cell) {
        return;
      }

      event.preventDefault();
      const bounds = selectionBoundsRef.current;
      const mode = hit ?? 'create';
      const { columns, rows } = engine.getGridMetrics();
      selectionGesture = {
        pointerId: event.pointerId,
        anchor: cell,
        previousBounds: bounds,
        mode,
        columns,
        rows,
      };
      setHoveredBrushCell(null);
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.toggle('is-selection-moving', mode === 'move');
      canvas.classList.toggle('is-selection-resizing', mode === 'resize');

      if (mode === 'create') {
        setSelectionBounds(createGridRect(cell, cell));
      }
      updateSelectionHover(event);
      return;
    }

    if (
      event.button === 1 ||
      (event.button === 0 && activeCanvasToolRef.current === 'none'
        && viewportZoomRef.current > 1)
    ) {
      if (!getViewportPointFromPointer(event)) {
        return;
      }

      startPan(event);
      return;
    }

    if (activeCanvasToolRef.current !== 'brush' || (event.button !== 0 && event.button !== 2)) {
      return;
    }

    event.preventDefault();
    activeBrushOperation = event.button === 2 ? 'erase' : 'paint';
    activeBrushPointerId = event.pointerId;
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
    if (selectionGesture?.pointerId === event.pointerId) {
      const engine = engineRef.current;
      const metrics = engine?.getGridMetrics();

      if (activeCanvasToolRef.current !== 'selection' || displayModeRef.current !== 'flat'
        || !selectionBoundsRef.current
        || !metrics || metrics.columns !== selectionGesture.columns
        || metrics.rows !== selectionGesture.rows) {
        endSelectionGesture();
        updateSelectionHover(null);
        return;
      }

      const cell = getBrushCellFromPointer(event, true);
      event.preventDefault();

      if (cell) {
        const { anchor, previousBounds, mode, columns, rows } = selectionGesture;
        const delta = { x: cell.x - anchor.x, y: cell.y - anchor.y };
        const bounds = mode === 'resize' && previousBounds
          ? resizeGridRect(previousBounds, delta, columns)
          : mode === 'move' && previousBounds
            ? moveGridRect(previousBounds, delta, columns, rows)
            : createGridRect(anchor, cell);
        setSelectionBounds(bounds);
        updateSelectionHover(event);
      }
      return;
    }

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

    if (seedPreviewVisibleRef.current) return;

    if (activeCanvasToolRef.current !== 'brush') {
      updateSelectionHover(event);
      return;
    }

    const cell = getBrushCellFromPointer(event);

    setHoveredBrushCell(cell);

    if (activeBrushPointerId !== event.pointerId || (event.buttons & 3) === 0) {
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
    if (selectionGesture?.pointerId === event.pointerId) {
      if (event.type !== 'pointerup') {
        const metrics = engineRef.current?.getGridMetrics();
        if (selectionBoundsRef.current && metrics?.columns === selectionGesture.columns
          && metrics.rows === selectionGesture.rows) {
          setSelectionBounds(selectionGesture.previousBounds);
        }
      } else {
        handlePointerMove(event);
      }
      endSelectionGesture();
      updateSelectionHover(event);
    }
    if (activeBrushPointerId === event.pointerId) {
      activeBrushPointerId = null;
      lastPaintedCellKey = null;
      activeContinuousBrush = null;
    }

    if (activePanPointerId === event.pointerId) {
      activePanPointerId = null;
      lastPanPoint = null;
      canvas.classList.remove('is-view-panning');
      updateSelectionHover(event);
    }
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  };

  const handlePointerLeave = () => {
    setHoveredBrushCell(null);
    updateSelectionHover(null);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented
      || activeCanvasToolRef.current !== 'selection' || displayModeRef.current !== 'flat'
      || (event.target instanceof Element
        && event.target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]'))) {
      return;
    }

    event.preventDefault();
    endSelectionGesture();
    setSelectionBounds(null);
    updateSelectionHover(null);
  };

  const handleContextMenu = (event: MouseEvent) => {
    if (seedPreviewVisibleRef.current || displayModeRef.current !== 'flat') {
      event.preventDefault();
      return;
    }

    if (activeCanvasToolRef.current === 'selection' && onSelectionContextMenu) {
      const bounds = selectionBoundsRef.current;
      const cell = getBrushCellFromPointer(event);
      if (!selectionGesture && activePanPointerId === null && bounds && cell
        && cell.x >= bounds.x && cell.x < bounds.x + bounds.width
        && cell.y >= bounds.y && cell.y < bounds.y + bounds.height) {
        event.preventDefault();
        updateSelectionHover(null);
        onSelectionContextMenu({ x: event.clientX, y: event.clientY });
      }
      return;
    }

    if (activeCanvasToolRef.current !== 'brush') {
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
    if (!seedPreviewVisibleRef.current && displayModeRef.current !== 'flat') {
      return;
    }

    if (event.shiftKey) {
      return;
    }

    if (selectionGesture) {
      event.preventDefault();
      return;
    }

    if (!seedPreviewVisibleRef.current && activeCanvasToolRef.current === 'brush') {
      return;
    }

    const viewportPoint = getViewportPointFromPointer(event);

    if (!viewportPoint) {
      return;
    }

    event.preventDefault();
    engineRef.current?.zoomViewportAt(viewportPoint, event.deltaY < 0 ? 1 : -1);
    updateSelectionHover(event);
  };

  const resetInteraction = () => {
    const pointerIds = [activeBrushPointerId, activePanPointerId];
    activeBrushPointerId = null;
    activePanPointerId = null;
    activeContinuousBrush = null;
    lastPaintedCellKey = null;
    lastPanPoint = null;
    endSelectionGesture();

    for (const pointerId of pointerIds) {
      if (pointerId !== null && canvas.hasPointerCapture(pointerId)) {
        canvas.releasePointerCapture(pointerId);
      }
    }
    canvas.classList.remove('is-view-panning');
    setHoveredBrushCell(null);
    updateSelectionHover(null);
  };

  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerEnd);
  canvas.addEventListener('pointercancel', handlePointerEnd);
  canvas.addEventListener('lostpointercapture', handlePointerEnd);
  canvas.addEventListener('pointerleave', handlePointerLeave);
  canvas.addEventListener('contextmenu', handleContextMenu);
  canvas.addEventListener('auxclick', handleAuxClick);
  canvas.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('keydown', handleKeyDown);

  return {
    applyContinuousBrush,
    resetInteraction,
    detach: () => {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerEnd);
      canvas.removeEventListener('pointercancel', handlePointerEnd);
      canvas.removeEventListener('lostpointercapture', handlePointerEnd);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      canvas.removeEventListener('auxclick', handleAuxClick);
      canvas.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      resetInteraction();
    },
  };
}

function createStampPayloadKey(payload: BrushStampPayload) {
  return payload.mode === 'refractory'
    ? `${payload.mode}:${payload.phase}:${payload.refractoryState}`
    : `${payload.mode}:${payload.phase}`;
}

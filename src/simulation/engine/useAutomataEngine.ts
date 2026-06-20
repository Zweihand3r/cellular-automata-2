import { useEffect, useRef } from 'react';
import { MAX_FRAME_DELTA_MS, MAX_STEPS_PER_FRAME } from '../../constants/defaults';
import { AutomataEngine } from './AutomataEngine';
import type { BrushMaskData, BrushShape } from '../brush/brushTypes';
import type { RuleMasks } from '../rules/lifeLikeRule';
import type { SeedSettings } from '../seeding/seedTypes';
import type { BrushMode, EngineVisualSettings, GridMetrics } from './engineTypes';

const BURST_STEPS_PER_FRAME = 20;
type BrushApplicationMode = 'stroke' | 'continuous';
type BrushCell = {
  x: number;
  y: number;
};

export type AutomataControls = {
  isPlaying: boolean;
  speed: number;
  stepToken: number;
  burstToken: number;
  burstSteps: number;
  seedApplyToken: number;
  clearToken: number;
  cellSize: number;
  wrapGrid: boolean;
  brushEnabled: boolean;
  brushApplicationMode: BrushApplicationMode;
  brushShape: BrushShape;
  customBrushMask: BrushMaskData | null;
  previewVisible: boolean;
  brushSize: number;
  viewportZoom: number;
  ruleMasks: RuleMasks;
  visualSettings: EngineVisualSettings;
  seedSettings: SeedSettings;
  onGridMetricsChange?: (metrics: GridMetrics) => void;
  onViewportZoomChange?: (viewportZoom: number) => void;
};

export function useAutomataEngine({
  isPlaying,
  speed,
  stepToken,
  burstToken,
  burstSteps,
  seedApplyToken,
  clearToken,
  cellSize,
  wrapGrid,
  brushEnabled,
  brushApplicationMode,
  brushShape,
  customBrushMask,
  previewVisible,
  brushSize,
  viewportZoom,
  ruleMasks,
  visualSettings,
  seedSettings,
  onGridMetricsChange,
  onViewportZoomChange,
}: AutomataControls) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<AutomataEngine | null>(null);
  const frameRef = useRef<number | null>(null);
  const burstFrameRef = useRef<number | null>(null);
  const controlsRef = useRef({ isPlaying, speed });
  const burstStepsRef = useRef(burstSteps);
  const brushEnabledRef = useRef(brushEnabled);
  const brushApplicationModeRef = useRef(brushApplicationMode);
  const brushShapeRef = useRef(brushShape);
  const customBrushMaskRef = useRef(customBrushMask);
  const previewVisibleRef = useRef(previewVisible);
  const brushSizeRef = useRef(brushSize);
  const viewportZoomRef = useRef(viewportZoom);
  const hoveredBrushCellRef = useRef<BrushCell | null>(null);
  const wrapGridRef = useRef(wrapGrid);
  const ruleMasksRef = useRef(ruleMasks);
  const visualSettingsRef = useRef(visualSettings);
  const seedSettingsRef = useRef(seedSettings);

  useEffect(() => {
    controlsRef.current = { isPlaying, speed };
  }, [isPlaying, speed]);

  useEffect(() => {
    burstStepsRef.current = burstSteps;
  }, [burstSteps]);

  useEffect(() => {
    brushEnabledRef.current = brushEnabled;
    updatePreviewOverlay(
      engineRef.current,
      brushEnabled,
      previewVisibleRef.current,
      hoveredBrushCellRef.current,
      brushSizeRef.current,
      brushShapeRef.current,
      customBrushMaskRef.current,
    );
  }, [brushEnabled]);

  useEffect(() => {
    brushApplicationModeRef.current = brushApplicationMode;
  }, [brushApplicationMode]);

  useEffect(() => {
    brushShapeRef.current = brushShape;
    updatePreviewOverlay(
      engineRef.current,
      brushEnabledRef.current,
      previewVisibleRef.current,
      hoveredBrushCellRef.current,
      brushSizeRef.current,
      brushShape,
      customBrushMaskRef.current,
    );
  }, [brushShape]);

  useEffect(() => {
    customBrushMaskRef.current = customBrushMask;
    updatePreviewOverlay(
      engineRef.current,
      brushEnabledRef.current,
      previewVisibleRef.current,
      hoveredBrushCellRef.current,
      brushSizeRef.current,
      brushShapeRef.current,
      customBrushMask,
    );
  }, [customBrushMask]);

  useEffect(() => {
    previewVisibleRef.current = previewVisible;
    updatePreviewOverlay(
      engineRef.current,
      brushEnabledRef.current,
      previewVisible,
      hoveredBrushCellRef.current,
      brushSizeRef.current,
      brushShapeRef.current,
      customBrushMaskRef.current,
    );
  }, [previewVisible]);

  useEffect(() => {
    brushSizeRef.current = brushSize;
    updatePreviewOverlay(
      engineRef.current,
      brushEnabledRef.current,
      previewVisibleRef.current,
      hoveredBrushCellRef.current,
      brushSize,
      brushShapeRef.current,
      customBrushMaskRef.current,
    );
  }, [brushSize]);

  useEffect(() => {
    viewportZoomRef.current = viewportZoom;
    engineRef.current?.setViewportZoom(viewportZoom);
  }, [viewportZoom]);

  useEffect(() => {
    wrapGridRef.current = wrapGrid;
  }, [wrapGrid]);

  useEffect(() => {
    ruleMasksRef.current = ruleMasks;
  }, [ruleMasks]);

  useEffect(() => {
    visualSettingsRef.current = visualSettings;
  }, [visualSettings]);

  useEffect(() => {
    seedSettingsRef.current = seedSettings;
  }, [seedSettings]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const engine = new AutomataEngine({
      canvas,
      cellSize,
      wrapGrid: wrapGridRef.current,
      ruleMasks: ruleMasksRef.current,
      seedSettings: seedSettingsRef.current,
      visualSettings: visualSettingsRef.current,
      onGridMetricsChange,
      onViewportZoomChange: (nextViewportZoom) => {
        viewportZoomRef.current = nextViewportZoom;
        onViewportZoomChange?.(nextViewportZoom);
      },
    });
    engineRef.current = engine;

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      engine.resize(width, height);
    });
    resizeObserver.observe(canvas);
    let lastPaintedCellKey: string | null = null;
    let activeBrushMode: BrushMode = 'add';
    let activeContinuousBrush: (BrushCell & { mode: BrushMode }) | null = null;
    let activePanPointerId: number | null = null;
    let lastPanPoint: { x: number; y: number } | null = null;

    const getViewportPointFromPointer = (event: Pick<PointerEvent, 'clientX' | 'clientY'>) => {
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

    const paintBrushCell = (cell: BrushCell, mode: BrushMode, force = false) => {
      const engine = engineRef.current;

      if (!engine || !brushEnabledRef.current) {
        return;
      }

      const maskKey = brushShapeRef.current === 'custom'
        ? customBrushMaskRef.current?.key ?? 'none'
        : 'primitive';
      const cellKey = `${cell.x}:${cell.y}:${brushSizeRef.current}:${brushShapeRef.current}:${maskKey}:${mode}`;

      if (!force && cellKey === lastPaintedCellKey) {
        return;
      }

      lastPaintedCellKey = cellKey;
      engine.paintBrush({
        mode,
        shape: brushShapeRef.current,
        mask: brushShapeRef.current === 'custom' ? customBrushMaskRef.current : null,
        x: cell.x,
        y: cell.y,
        size: brushSizeRef.current,
      });
    };

    const applyContinuousBrush = () => {
      if (brushApplicationModeRef.current !== 'continuous' || !activeContinuousBrush) {
        return;
      }

      paintBrushCell(activeContinuousBrush, activeContinuousBrush.mode, true);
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
      if (
        event.button === 1 ||
        (event.button === 0 && !brushEnabledRef.current && viewportZoomRef.current > 1)
      ) {
        startPan(event);
        return;
      }

      if (!brushEnabledRef.current || (event.button !== 0 && event.button !== 2)) {
        return;
      }

      event.preventDefault();
      activeBrushMode = event.button === 2 ? 'erase' : 'add';
      lastPaintedCellKey = null;
      canvas.setPointerCapture(event.pointerId);
      const cell = getBrushCellFromPointer(event);

      setHoveredBrushCell(cell);

      if (!cell) {
        return;
      }

      activeContinuousBrush = {
        ...cell,
        mode: activeBrushMode,
      };
      paintBrushCell(cell, activeBrushMode, brushApplicationModeRef.current === 'continuous');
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
        mode: activeBrushMode,
      };
      paintBrushCell(cell, activeBrushMode, brushApplicationModeRef.current === 'continuous');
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

    let lastTime = performance.now();
    let elapsed = 0;
    const tick = (time: number) => {
      const { isPlaying: playing, speed: stepsPerSecond } = controlsRef.current;
      const stepDuration = 1000 / stepsPerSecond;
      const delta = time - lastTime;
      lastTime = time;

      if (playing) {
        elapsed = delta > MAX_FRAME_DELTA_MS ? 0 : elapsed + delta;
        let steps = 0;

        while (elapsed >= stepDuration && steps < MAX_STEPS_PER_FRAME) {
          engine.step();
          elapsed -= stepDuration;
          steps += 1;
        }
      } else {
        elapsed = 0;
      }

      applyContinuousBrush();
      frameRef.current = requestAnimationFrame(tick);
    };

    const resetTiming = () => {
      lastTime = performance.now();
      elapsed = 0;
    };

    document.addEventListener('visibilitychange', resetTiming);
    window.addEventListener('focus', resetTiming);
    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      if (burstFrameRef.current !== null) {
        cancelAnimationFrame(burstFrameRef.current);
      }

      document.removeEventListener('visibilitychange', resetTiming);
      window.removeEventListener('focus', resetTiming);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerEnd);
      canvas.removeEventListener('pointercancel', handlePointerEnd);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      canvas.removeEventListener('auxclick', handleAuxClick);
      canvas.removeEventListener('wheel', handleWheel);
      canvas.classList.remove('is-view-panning');
      resizeObserver.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, [cellSize, onGridMetricsChange, onViewportZoomChange]);

  useEffect(() => {
    engineRef.current?.setWrapGrid(wrapGrid);
  }, [wrapGrid]);

  useEffect(() => {
    engineRef.current?.setRuleMasks(ruleMasks);
  }, [ruleMasks]);

  useEffect(() => {
    engineRef.current?.setVisualSettings(visualSettings);
  }, [visualSettings]);

  useEffect(() => {
    if (stepToken > 0 && !controlsRef.current.isPlaying) {
      engineRef.current?.step();
    }
  }, [stepToken]);

  useEffect(() => {
    if (burstToken <= 0 || controlsRef.current.isPlaying) {
      return undefined;
    }

    if (burstFrameRef.current !== null) {
      cancelAnimationFrame(burstFrameRef.current);
    }

    let remainingSteps = burstStepsRef.current;

    const runBurstChunk = () => {
      const engine = engineRef.current;

      if (!engine || controlsRef.current.isPlaying) {
        burstFrameRef.current = null;
        return;
      }

      const stepsThisFrame = Math.min(BURST_STEPS_PER_FRAME, remainingSteps);

      for (let step = 0; step < stepsThisFrame; step += 1) {
        engine.step();
      }

      remainingSteps -= stepsThisFrame;

      if (remainingSteps > 0) {
        burstFrameRef.current = requestAnimationFrame(runBurstChunk);
        return;
      }

      burstFrameRef.current = null;
    };

    runBurstChunk();

    return () => {
      if (burstFrameRef.current !== null) {
        cancelAnimationFrame(burstFrameRef.current);
        burstFrameRef.current = null;
      }
    };
  }, [burstToken]);

  useEffect(() => {
    if (seedApplyToken > 0) {
      engineRef.current?.applySeed(seedSettingsRef.current);
    }
  }, [seedApplyToken]);

  useEffect(() => {
    if (clearToken > 0) {
      engineRef.current?.clear();
    }
  }, [clearToken]);

  return canvasRef;
}

function updatePreviewOverlay(
  engine: AutomataEngine | null,
  brushEnabled: boolean,
  previewVisible: boolean,
  cell: BrushCell | null,
  brushSize: number,
  brushShape: BrushShape,
  customBrushMask: BrushMaskData | null,
) {
  if (!engine) {
    return;
  }

  engine.setPreviewOverlay({
    visible: brushEnabled && previewVisible && cell !== null,
    x: cell?.x ?? 0,
    y: cell?.y ?? 0,
    size: brushSize,
    shape: brushShape,
    mask: brushShape === 'custom' ? customBrushMask : null,
  });
}

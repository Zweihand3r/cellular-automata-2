import { useEffect, useRef } from 'react';
import type { BrushMaskData, BrushShape } from '../../brush/brushTypes';
import type { RuleMasks } from '../../rules/lifeLikeRule';
import type { SeedSettings } from '../../seeding/seedTypes';
import { AutomataEngine } from '../AutomataEngine';
import type { EngineVisualSettings, GridMetrics } from '../engineTypes';
import { runBurstCommand } from './engineCommands';
import type { BrushApplicationMode, BrushCell } from './engineHookTypes';
import { startEnginePlaybackLoop } from './enginePlayback';
import { attachEnginePointerInput } from './enginePointerInput';
import { updatePreviewOverlay } from './enginePreview';

export type AutomataControls = {
  isPlaying: boolean;
  speed: number;
  stepToken: number;
  burstToken: number;
  burstSteps: number;
  seedApplyToken: number;
  clearToken: number;
  lineageCleanupToken: number;
  lineageCleanupLineageId: number | null;
  cellSize: number;
  wrapGrid: boolean;
  brushEnabled: boolean;
  brushApplicationMode: BrushApplicationMode;
  brushShape: BrushShape;
  customBrushMask: BrushMaskData | null;
  previewVisible: boolean;
  brushSize: number;
  selectedLineageId: number;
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
  lineageCleanupToken,
  lineageCleanupLineageId,
  cellSize,
  wrapGrid,
  brushEnabled,
  brushApplicationMode,
  brushShape,
  customBrushMask,
  previewVisible,
  brushSize,
  selectedLineageId,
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
  const selectedLineageIdRef = useRef(selectedLineageId);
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
    selectedLineageIdRef.current = selectedLineageId;
    engineRef.current?.setSelectedLineageId(selectedLineageId);
  }, [selectedLineageId]);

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
      selectedLineageId: selectedLineageIdRef.current,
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

    const pointerInput = attachEnginePointerInput({
      canvas,
      engineRef,
      viewportZoomRef,
      brushEnabledRef,
      brushApplicationModeRef,
      brushShapeRef,
      customBrushMaskRef,
      previewVisibleRef,
      brushSizeRef,
      selectedLineageIdRef,
      hoveredBrushCellRef,
    });
    const stopPlaybackLoop = startEnginePlaybackLoop({
      engine,
      frameRef,
      controlsRef,
      applyContinuousBrush: pointerInput.applyContinuousBrush,
    });

    return () => {
      stopPlaybackLoop();

      if (burstFrameRef.current !== null) {
        cancelAnimationFrame(burstFrameRef.current);
        burstFrameRef.current = null;
      }

      pointerInput.detach();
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

    return runBurstCommand({
      engineRef,
      controlsRef,
      burstStepsRef,
      burstFrameRef,
    });
  }, [burstToken]);

  useEffect(() => {
    if (seedApplyToken > 0) {
      engineRef.current?.applySeed(seedSettingsRef.current, selectedLineageIdRef.current);
    }
  }, [seedApplyToken]);

  useEffect(() => {
    if (clearToken > 0) {
      engineRef.current?.clear();
    }
  }, [clearToken]);

  useEffect(() => {
    if (lineageCleanupToken > 0 && lineageCleanupLineageId !== null) {
      engineRef.current?.removeLineage(lineageCleanupLineageId);
    }
  }, [lineageCleanupLineageId, lineageCleanupToken]);

  return canvasRef;
}

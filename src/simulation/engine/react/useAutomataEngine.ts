import { useEffect, useRef } from 'react';
import type { BrushMaskData, BrushShape } from '../../brush/brushTypes';
import type { DisplayMode } from '../../../constants/displayModes';
import type { NeighborhoodRuleMasks } from '../../rules/ruleNeighborhood';
import type { SeedSettings } from '../../seeding/seedTypes';
import { AutomataEngine } from '../AutomataEngine';
import type { CanvasTransformType } from '../../canvasTransforms';
import type {
  EngineVisualSettings,
  GridMetrics,
  GridResolutionSettings,
  PlanetViewSettings,
} from '../engineTypes';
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
  canvasTransformToken: number;
  canvasTransformType: CanvasTransformType;
  lineageCleanupToken: number;
  lineageCleanupLineageId: number | null;
  cellSize: number;
  gridResolution: GridResolutionSettings;
  displayMode: DisplayMode;
  wrapGrid: boolean;
  brushEnabled: boolean;
  brushApplicationMode: BrushApplicationMode;
  brushShape: BrushShape;
  customBrushMask: BrushMaskData | null;
  previewVisible: boolean;
  brushSize: number;
  selectedLineageId: number;
  seedLineageIds: readonly number[];
  viewportZoom: number;
  planetViewSettings: PlanetViewSettings;
  ruleMasks: NeighborhoodRuleMasks;
  visualSettings: EngineVisualSettings;
  seedSettings: SeedSettings;
  seedPreviewVisible: boolean;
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
  canvasTransformToken,
  canvasTransformType,
  lineageCleanupToken,
  lineageCleanupLineageId,
  cellSize,
  gridResolution,
  wrapGrid,
  brushEnabled,
  brushApplicationMode,
  brushShape,
  customBrushMask,
  previewVisible,
  brushSize,
  selectedLineageId,
  seedLineageIds,
  viewportZoom,
  displayMode,
  planetViewSettings,
  ruleMasks,
  visualSettings,
  seedSettings,
  seedPreviewVisible,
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
  const seedLineageIdsRef = useRef(seedLineageIds);
  const viewportZoomRef = useRef(viewportZoom);
  const planetViewSettingsRef = useRef(planetViewSettings);
  const hoveredBrushCellRef = useRef<BrushCell | null>(null);
  const displayModeRef = useRef(displayMode);
  const wrapGridRef = useRef(wrapGrid);
  const ruleMasksRef = useRef(ruleMasks);
  const visualSettingsRef = useRef(visualSettings);
  const seedSettingsRef = useRef(seedSettings);
  const seedPreviewVisibleRef = useRef(seedPreviewVisible);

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
    seedLineageIdsRef.current = seedLineageIds;
    engineRef.current?.setSeedLineageIds(seedLineageIds);
    engineRef.current?.setSeedPreviewOverlay({
      visible: seedPreviewVisibleRef.current,
      lineageIds: seedLineageIds,
      settings: seedPreviewVisibleRef.current ? seedSettingsRef.current : null,
    });
  }, [seedLineageIds]);

  useEffect(() => {
    viewportZoomRef.current = viewportZoom;
    engineRef.current?.setViewportZoom(viewportZoom);
  }, [viewportZoom]);

  useEffect(() => {
    displayModeRef.current = displayMode;
    engineRef.current?.setDisplayMode(displayMode);
  }, [displayMode]);

  useEffect(() => {
    planetViewSettingsRef.current = planetViewSettings;
    engineRef.current?.setPlanetViewSettings(planetViewSettings);
  }, [planetViewSettings]);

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
    engineRef.current?.setSeedPreviewOverlay({
      visible: seedPreviewVisibleRef.current,
      lineageIds: seedLineageIdsRef.current,
      settings: seedPreviewVisibleRef.current ? seedSettings : null,
    });
  }, [seedSettings]);

  useEffect(() => {
    seedPreviewVisibleRef.current = seedPreviewVisible;
    engineRef.current?.setSeedPreviewOverlay({
      visible: seedPreviewVisible,
      lineageIds: seedLineageIdsRef.current,
      settings: seedPreviewVisible ? seedSettingsRef.current : null,
    });
  }, [seedPreviewVisible]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const engine = new AutomataEngine({
      canvas,
      cellSize,
      gridResolution,
      displayMode: displayModeRef.current,
      planetViewSettings: planetViewSettingsRef.current,
      wrapGrid: wrapGridRef.current,
      ruleMasks: ruleMasksRef.current,
      seedSettings: seedSettingsRef.current,
      selectedLineageId: selectedLineageIdRef.current,
      seedLineageIds: seedLineageIdsRef.current,
      visualSettings: visualSettingsRef.current,
      onGridMetricsChange,
      onViewportZoomChange: (nextViewportZoom) => {
        viewportZoomRef.current = nextViewportZoom;
        onViewportZoomChange?.(nextViewportZoom);
      },
    });
    engineRef.current = engine;
    engine.setSeedPreviewOverlay({
      visible: seedPreviewVisibleRef.current,
      lineageIds: seedLineageIdsRef.current,
      settings: seedPreviewVisibleRef.current ? seedSettingsRef.current : null,
    });

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      engine.resize(width, height);
    });
    resizeObserver.observe(canvas);

    const pointerInput = attachEnginePointerInput({
      canvas,
      engineRef,
      displayModeRef,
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
  }, [cellSize, gridResolution, onGridMetricsChange, onViewportZoomChange]);

  useEffect(() => {
    engineRef.current?.setWrapGrid(wrapGrid);
  }, [wrapGrid]);

  useEffect(() => {
    engineRef.current?.setRuleMasks(ruleMasks);
  }, [ruleMasks]);

  useEffect(() => {
    engineRef.current?.setVisualSettings(visualSettings);
    engineRef.current?.setSeedPreviewOverlay({
      visible: seedPreviewVisibleRef.current,
      lineageIds: seedLineageIdsRef.current,
      settings: seedPreviewVisibleRef.current ? seedSettingsRef.current : null,
    });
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
      engineRef.current?.applySeed(
        seedSettingsRef.current,
        selectedLineageIdRef.current,
        seedLineageIdsRef.current,
      );
    }
  }, [seedApplyToken]);

  useEffect(() => {
    if (clearToken > 0) {
      engineRef.current?.clear();
    }
  }, [clearToken]);

  useEffect(() => {
    if (canvasTransformToken > 0) {
      engineRef.current?.transformCanvas(canvasTransformType);
    }
  }, [canvasTransformToken, canvasTransformType]);

  useEffect(() => {
    if (lineageCleanupToken > 0 && lineageCleanupLineageId !== null) {
      engineRef.current?.removeLineage(lineageCleanupLineageId);
    }
  }, [lineageCleanupLineageId, lineageCleanupToken]);

  return canvasRef;
}

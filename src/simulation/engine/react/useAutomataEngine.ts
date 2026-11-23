import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CanvasTool } from '../../../constants/canvasTools';
import type {
  BrushMaskData,
  BrushShape,
  BrushStampPayload,
} from '../../brush/brushTypes';
import type { SceneForm } from '../../../constants/scene';
import type { DisplayMode } from '../../../constants/displayModes';
import type {
  CameraNavigationSettings,
  SceneCameraCommand,
} from '../../../constants/camera';
import type { NeighborhoodRuleMasks } from '../../rules/ruleNeighborhood';
import type {
  ImageSeedAsset,
  SeedPreviewInspectionMode,
  SeedSource,
} from '../../seeding/seedTypes';
import { disposeImageSeedAsset } from '../../seeding/imageSeedAsset';
import { AutomataEngine } from '../AutomataEngine';
import type { SceneCameraPoses } from '../../camera/sceneCameraPose';
import type { CanvasTransformType } from '../../canvasTransforms';
import type {
  EngineRegionOverlaySettings,
  EngineVisualSettings,
  EngineRuleSplitSettings,
  GridMetrics,
  GridResolutionSettings,
  PlanetViewSettings,
} from '../engineTypes';
import type { LineageMutation } from '../../lineageEncoding';
import { runBurstCommand } from '../../playback/runBurstCommand';
import type { BrushApplicationMode, BrushCell, SelectionContextMenuPoint } from './engineHookTypes';
import { startEnginePlaybackLoop } from './enginePlayback';
import {
  attachEnginePointerInput,
  type EnginePointerInputBinding,
} from './enginePointerInput';
import { updatePreviewOverlay } from './enginePreview';
import { startEngineSelectionReadback } from './engineSelectionReadback';
import type { GridRect, GridStateRegion } from '../../selection/gridSelection';
import { equalGridRects } from '../../selection/gridSelection';
import { registerSelectionCaptureProvider } from '../../selection/selectionCapture';
import { createSelectionReadbackGate } from './selectionReadbackGate';
import {
  registerCanvasExportSource,
  updateCanvasExportSize,
} from '../../../state/useCanvasExportStore';
import {
  MOORE24_RULE_NEIGHBORHOOD_OFFSETS,
  RULE_NEIGHBORHOOD_OFFSETS,
} from '../../rules/ruleNeighborhood';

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
  lineageMutation: LineageMutation | null;
  lineageMutationToken: number;
  cellSize: number;
  gridResolution: GridResolutionSettings;
  displayMode: DisplayMode;
  sceneForm: SceneForm;
  sceneBlackBackground: boolean;
  cameraNavigation: CameraNavigationSettings;
  sceneCameraCommand: SceneCameraCommand;
  wrapGrid: boolean;
  activeCanvasTool: CanvasTool;
  brushApplicationMode: BrushApplicationMode;
  brushStampPayload: BrushStampPayload | null;
  brushShape: BrushShape;
  brushMask: BrushMaskData | null;
  previewVisible: boolean;
  brushSize: number;
  selectedLineageId: number;
  seedSource: SeedSource;
  seedSourceAvailable: boolean;
  retainedImageSeedAsset: ImageSeedAsset | null;
  viewportZoom: number;
  planetViewSettings: PlanetViewSettings;
  ruleMasks: NeighborhoodRuleMasks;
  ruleSplitSettings: EngineRuleSplitSettings;
  regionOverlaySettings: EngineRegionOverlaySettings;
  visualSettings: EngineVisualSettings;
  seedPreviewInspectionMode: SeedPreviewInspectionMode;
  seedPreviewVisible: boolean;
  onGridMetricsChange?: (metrics: GridMetrics) => void;
  onViewportZoomChange?: (viewportZoom: number) => void;
  selectionBounds: GridRect | null;
  selectionPreviewVisible: boolean;
  onSelectionBoundsChange: (bounds: GridRect | null) => void;
  onSelectionContextMenu?: (point: SelectionContextMenuPoint) => void;
  onSelectionCapture: (capture: GridStateRegion) => void;
  onSelectionCaptureError: (error: string) => void;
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
  lineageMutation,
  lineageMutationToken,
  cellSize,
  gridResolution,
  wrapGrid,
  activeCanvasTool,
  brushApplicationMode,
  brushStampPayload,
  brushShape,
  brushMask,
  previewVisible,
  brushSize,
  selectedLineageId,
  seedSource,
  seedSourceAvailable,
  retainedImageSeedAsset,
  viewportZoom,
  displayMode,
  sceneForm,
  sceneBlackBackground,
  cameraNavigation,
  sceneCameraCommand,
  planetViewSettings,
  ruleMasks,
  ruleSplitSettings,
  regionOverlaySettings,
  visualSettings,
  seedPreviewInspectionMode,
  seedPreviewVisible,
  onGridMetricsChange,
  onViewportZoomChange,
  selectionBounds,
  selectionPreviewVisible,
  onSelectionBoundsChange,
  onSelectionContextMenu,
  onSelectionCapture,
  onSelectionCaptureError,
}: AutomataControls) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handledCameraCommand = useRef(sceneCameraCommand.id);
  const cameraCommandRef = useRef(sceneCameraCommand);
  const cameraReadyRef = useRef(false);
  const engineRef = useRef<AutomataEngine | null>(null);
  const cameraPosesRef = useRef<SceneCameraPoses>({});
  const frameRef = useRef<number | null>(null);
  const burstFrameRef = useRef<number | null>(null);
  const controlsRef = useRef({ isPlaying, speed });
  const burstStepsRef = useRef(burstSteps);
  const activeCanvasToolRef = useRef(activeCanvasTool);
  const pointerInputRef = useRef<EnginePointerInputBinding | null>(null);
  const brushApplicationModeRef = useRef(brushApplicationMode);
  const brushStampPayloadRef = useRef(brushStampPayload);
  const brushShapeRef = useRef(brushShape);
  const brushMaskRef = useRef(brushMask);
  const previewVisibleRef = useRef(previewVisible);
  const brushSizeRef = useRef(brushSize);
  const selectedLineageIdRef = useRef(selectedLineageId);
  const seedSourceRef = useRef(seedSource);
  const seedSourceAvailableRef = useRef(seedSourceAvailable);
  const appliedSeedSourceRef = useRef(seedSource);
  const retainedImageSeedAssetRef = useRef(retainedImageSeedAsset);
  const viewportZoomRef = useRef(viewportZoom);
  const planetViewSettingsRef = useRef(planetViewSettings);
  const hoveredBrushCellRef = useRef<BrushCell | null>(null);
  const displayModeRef = useRef(displayMode);
  const sceneFormRef = useRef(sceneForm);
  const sceneBlackBackgroundRef = useRef(sceneBlackBackground);
  const cameraNavigationRef = useRef(cameraNavigation);
  const wrapGridRef = useRef(wrapGrid);
  const ruleMasksRef = useRef(ruleMasks);
  const ruleSplitSettingsRef = useRef(ruleSplitSettings);
  const regionOverlaySettingsRef = useRef(regionOverlaySettings);
  const visualSettingsRef = useRef(visualSettings);
  const seedPreviewInspectionModeRef = useRef(seedPreviewInspectionMode);
  const seedPreviewVisibleRef = useRef(seedPreviewVisible);
  const selectionBoundsRef = useRef(selectionBounds);
  const selectionContextMenuRef = useRef(onSelectionContextMenu);
  const [selectionReadbackGate] = useState(createSelectionReadbackGate);
  const hasSelection = selectionBounds !== null;

  useLayoutEffect(() => {
    selectionBoundsRef.current = selectionBounds;
  }, [selectionBounds]);

  useLayoutEffect(() => {
    selectionContextMenuRef.current = onSelectionContextMenu;
  }, [onSelectionContextMenu]);

  useEffect(() => {
    controlsRef.current = { isPlaying, speed };
  }, [isPlaying, speed]);

  useEffect(() => {
    burstStepsRef.current = burstSteps;
  }, [burstSteps]);

  useLayoutEffect(() => {
    activeCanvasToolRef.current = activeCanvasTool;
    seedPreviewVisibleRef.current = seedPreviewVisible;
    pointerInputRef.current?.resetInteraction();
  }, [activeCanvasTool, displayMode, seedPreviewVisible]);

  useEffect(() => {
    brushApplicationModeRef.current = brushApplicationMode;
  }, [brushApplicationMode]);

  useEffect(() => {
    brushStampPayloadRef.current = brushStampPayload;
  }, [brushStampPayload]);

  useEffect(() => {
    brushShapeRef.current = brushShape;
    updatePreviewOverlay(
      engineRef.current,
      activeCanvasToolRef.current === 'brush',
      previewVisibleRef.current,
      hoveredBrushCellRef.current,
      brushSizeRef.current,
      brushShape,
      brushMaskRef.current,
    );
  }, [brushShape]);

  useEffect(() => {
    brushMaskRef.current = brushMask;
    updatePreviewOverlay(
      engineRef.current,
      activeCanvasToolRef.current === 'brush',
      previewVisibleRef.current,
      hoveredBrushCellRef.current,
      brushSizeRef.current,
      brushShapeRef.current,
      brushMask,
    );
  }, [brushMask]);

  useEffect(() => {
    previewVisibleRef.current = previewVisible;
    updatePreviewOverlay(
      engineRef.current,
      activeCanvasToolRef.current === 'brush',
      previewVisible,
      hoveredBrushCellRef.current,
      brushSizeRef.current,
      brushShapeRef.current,
      brushMaskRef.current,
    );
  }, [previewVisible]);

  useEffect(() => {
    brushSizeRef.current = brushSize;
    updatePreviewOverlay(
      engineRef.current,
      activeCanvasToolRef.current === 'brush',
      previewVisibleRef.current,
      hoveredBrushCellRef.current,
      brushSize,
      brushShapeRef.current,
      brushMaskRef.current,
    );
  }, [brushSize]);

  useEffect(() => {
    selectedLineageIdRef.current = selectedLineageId;
    engineRef.current?.setSelectedLineageId(selectedLineageId);
  }, [selectedLineageId]);

  useEffect(() => {
    viewportZoomRef.current = viewportZoom;
    engineRef.current?.setViewportZoom(viewportZoom);
    if (canvasRef.current) updateCanvasExportSize(canvasRef.current);
  }, [viewportZoom]);

  useEffect(() => {
    displayModeRef.current = displayMode;
    engineRef.current?.setDisplayMode(displayMode);
    if (canvasRef.current) updateCanvasExportSize(canvasRef.current);
  }, [displayMode]);

  useEffect(() => {
    sceneFormRef.current = sceneForm;
    engineRef.current?.setSceneForm(sceneForm);
  }, [sceneForm]);

  useEffect(() => {
    planetViewSettingsRef.current = planetViewSettings;
    engineRef.current?.setPlanetViewSettings(planetViewSettings);
  }, [planetViewSettings]);

  useEffect(() => {
    sceneBlackBackgroundRef.current = sceneBlackBackground;
    engineRef.current?.setSceneBlackBackground(sceneBlackBackground);
  }, [sceneBlackBackground]);

  useEffect(() => {
    cameraNavigationRef.current = cameraNavigation;
    engineRef.current?.setCameraNavigation(cameraNavigation);
  }, [cameraNavigation]);

  useEffect(() => {
    cameraCommandRef.current = sceneCameraCommand;
  }, [sceneCameraCommand]);

  useEffect(() => {
    wrapGridRef.current = wrapGrid;
  }, [wrapGrid]);

  useEffect(() => {
    ruleMasksRef.current = ruleMasks;
  }, [ruleMasks]);

  useEffect(() => {
    ruleSplitSettingsRef.current = ruleSplitSettings;
  }, [ruleSplitSettings]);

  useEffect(() => {
    regionOverlaySettingsRef.current = regionOverlaySettings;
  }, [regionOverlaySettings]);

  useEffect(() => {
    visualSettingsRef.current = visualSettings;
  }, [visualSettings]);

  useEffect(() => {
    const previousRetainedAsset = retainedImageSeedAssetRef.current;
    retainedImageSeedAssetRef.current = retainedImageSeedAsset;
    disposeRetiredImageSeedAsset(
      previousRetainedAsset,
      seedSourceRef.current,
      appliedSeedSourceRef.current,
      retainedImageSeedAsset,
    );
  }, [retainedImageSeedAsset]);

  useEffect(() => {
    seedSourceAvailableRef.current = seedSourceAvailable;
  }, [seedSourceAvailable]);

  useEffect(() => {
    const previousConfiguredSource = seedSourceRef.current;
    seedSourceRef.current = seedSource;
    engineRef.current?.setSeedPreviewOverlay({
      inspectionMode: seedPreviewInspectionModeRef.current,
      visible: seedPreviewVisibleRef.current,
      source: seedPreviewVisibleRef.current ? seedSource : null,
    });
    disposeRetiredImageSeedAsset(
      getImageSeedAsset(previousConfiguredSource),
      seedSource,
      appliedSeedSourceRef.current,
      retainedImageSeedAssetRef.current,
    );
  }, [seedSource]);

  useEffect(() => {
    seedPreviewVisibleRef.current = seedPreviewVisible;
    engineRef.current?.setSeedPreviewOverlay({
      inspectionMode: seedPreviewInspectionModeRef.current,
      visible: seedPreviewVisible,
      source: seedPreviewVisible ? seedSourceRef.current : null,
    });
  }, [seedPreviewVisible]);

  useEffect(() => {
    seedPreviewInspectionModeRef.current = seedPreviewInspectionMode;
    engineRef.current?.setSeedPreviewOverlay({
      inspectionMode: seedPreviewInspectionMode,
      visible: seedPreviewVisibleRef.current,
      source: seedPreviewVisibleRef.current ? seedSourceRef.current : null,
    });
  }, [seedPreviewInspectionMode]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const engine = new AutomataEngine({
      canvas,
      cellSize,
      gridResolution,
      viewportZoom: viewportZoomRef.current,
      displayMode: displayModeRef.current,
      sceneForm: sceneFormRef.current,
      sceneBlackBackground: sceneBlackBackgroundRef.current,
      cameraNavigation: cameraNavigationRef.current,
      cameraPoses: cameraPosesRef.current,
      planetViewSettings: planetViewSettingsRef.current,
      wrapGrid: wrapGridRef.current,
      ruleMasks: ruleMasksRef.current,
      ruleSplitSettings: ruleSplitSettingsRef.current,
      regionOverlaySettings: regionOverlaySettingsRef.current,
      seedSource: appliedSeedSourceRef.current,
      selectedLineageId: selectedLineageIdRef.current,
      visualSettings: visualSettingsRef.current,
      onGridMetricsChange,
      onViewportZoomChange: (nextViewportZoom) => {
        viewportZoomRef.current = nextViewportZoom;
        onViewportZoomChange?.(nextViewportZoom);
      },
    });
    engineRef.current = engine;
    const unregisterCanvasExport = registerCanvasExportSource({
      canvas,
      instrumentMode: '2d',
      captureImage: (settings, selection) => engine.captureImage(settings, selection),
      getSelectionSize: (bounds) => engine.getSelectionImageSize(bounds),
      setRecordingPresentation: (active) => engine.setRecordingPresentation(active),
      startSelectionCapture: (options) => engine.startSelectionCapture(options),
    });
    engine.setSeedPreviewOverlay({
      inspectionMode: seedPreviewInspectionModeRef.current,
      visible: seedPreviewVisibleRef.current,
      source: seedPreviewVisibleRef.current ? seedSourceRef.current : null,
    });

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      engine.resize(width, height);
      if (width > 0 && height > 0) {
        cameraReadyRef.current = true;
        applyCameraCommand(engine, cameraCommandRef.current, handledCameraCommand);
      }
      updateCanvasExportSize(canvas);
    });
    resizeObserver.observe(canvas);

    const pointerInput = attachEnginePointerInput({
      canvas,
      engineRef,
      displayModeRef,
      seedPreviewVisibleRef,
      viewportZoomRef,
      activeCanvasToolRef,
      brushApplicationModeRef,
      brushStampPayloadRef,
      brushShapeRef,
      brushMaskRef,
      previewVisibleRef,
      brushSizeRef,
      selectedLineageIdRef,
      hoveredBrushCellRef,
      selectionBoundsRef,
      onSelectionBoundsChange,
      onSelectionContextMenu: (point) => selectionContextMenuRef.current?.(point),
    });
    pointerInputRef.current = pointerInput;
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
      pointerInputRef.current = null;
      resizeObserver.disconnect();
      unregisterCanvasExport();
      cameraReadyRef.current = false;
      cameraPosesRef.current = engine.captureSceneCameraPoses();
      engine.dispose();
      engineRef.current = null;
    };
  }, [cellSize, gridResolution, onGridMetricsChange, onViewportZoomChange, onSelectionBoundsChange]);

  useEffect(() => {
    engineRef.current?.setSelectionBounds(displayMode === 'flat' ? selectionBounds : null);
    if (activeCanvasTool !== 'selection' || displayMode !== 'flat') {
      engineRef.current?.setSelectionHandleVisible(false);
    }
  }, [selectionBounds, activeCanvasTool, displayMode, cellSize, gridResolution]);

  useEffect(() => registerSelectionCaptureProvider((bounds) => selectionReadbackGate.fresh(async (read) => {
    const engine = engineRef.current;
    if (!engine || displayModeRef.current !== 'flat' || !equalGridRects(selectionBoundsRef.current, bounds)) {
      throw new Error('The selection is no longer available in the flat grid.');
    }
    const masks = ruleMasksRef.current;
    const offsets = masks.neighborhoodId === 'custom'
      ? MOORE24_RULE_NEIGHBORHOOD_OFFSETS.filter((_, index) => masks.customNeighborhoodMask[index] > 0)
      : RULE_NEIGHBORHOOD_OFFSETS[masks.neighborhoodId];
    const rule = {
      // Custom masks can retain enabled counts that their current offsets cannot reach.
      birth: masks.birth.flatMap((enabled, count) => enabled > 0 && count <= offsets.length ? [count] : []),
      survival: masks.survival.flatMap((enabled, count) => enabled > 0 && count <= offsets.length ? [count] : []),
      stateCount: masks.stateCount,
      neighborhoodOffsets: offsets.map(([x, y]) => [x, y] as const),
    };
    const splitEnabled = ruleSplitSettingsRef.current.enabled;
    const region = await read(engine, bounds);
    if (engineRef.current !== engine) throw new Error('The grid changed during capture. Please try again.');
    return { region, rule, splitEnabled };
  })), [selectionReadbackGate, cellSize, gridResolution]);

  useEffect(() => {
    if (!hasSelection || !selectionPreviewVisible || displayMode !== 'flat') {
      return;
    }

    return startEngineSelectionReadback({
      engineRef,
      boundsRef: selectionBoundsRef,
      gate: selectionReadbackGate,
      onCapture: onSelectionCapture,
      onError: onSelectionCaptureError,
    });
  }, [hasSelection, selectionPreviewVisible, displayMode, cellSize, gridResolution,
    onSelectionCapture, onSelectionCaptureError, selectionReadbackGate]);

  useEffect(() => {
    engineRef.current?.setWrapGrid(wrapGrid);
  }, [wrapGrid]);

  useEffect(() => {
    engineRef.current?.setRuleMasks(ruleMasks);
  }, [ruleMasks]);

  useEffect(() => {
    engineRef.current?.setRuleSplitSettings(ruleSplitSettings);
  }, [ruleSplitSettings]);

  useEffect(() => {
    engineRef.current?.setRegionOverlaySettings(regionOverlaySettings);
  }, [regionOverlaySettings]);

  useEffect(() => {
    engineRef.current?.setVisualSettings(visualSettings);
    engineRef.current?.setSeedPreviewOverlay({
      inspectionMode: seedPreviewInspectionModeRef.current,
      visible: seedPreviewVisibleRef.current,
      source: seedPreviewVisibleRef.current ? seedSourceRef.current : null,
    });
  }, [visualSettings]);

  useEffect(() => {
    const engine = engineRef.current;
    if (engine && cameraReadyRef.current) {
      applyCameraCommand(engine, sceneCameraCommand, handledCameraCommand);
    }
  }, [sceneCameraCommand]);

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
    if (seedApplyToken > 0 && seedSourceAvailableRef.current) {
      const previousAppliedSource = appliedSeedSourceRef.current;

      engineRef.current?.applySeed(
        seedSourceRef.current,
        selectedLineageIdRef.current,
      );
      appliedSeedSourceRef.current = seedSourceRef.current;
      disposeRetiredImageSeedAsset(
        getImageSeedAsset(previousAppliedSource),
        seedSourceRef.current,
        appliedSeedSourceRef.current,
        retainedImageSeedAssetRef.current,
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
    if (lineageMutationToken <= 0 || !lineageMutation) {
      return;
    }

    engineRef.current?.applyLineageMutation(
      lineageMutation,
      seedSourceRef.current,
    );
    appliedSeedSourceRef.current = seedSourceRef.current;
  }, [lineageMutation, lineageMutationToken]);

  return canvasRef;
}

function applyCameraCommand(
  engine: AutomataEngine,
  command: SceneCameraCommand,
  handledId: { current: number },
) {
  if (command.id === handledId.current) return;
  engine.applySceneCameraView(command.view);
  handledId.current = command.id;
}

function getImageSeedAsset(source: SeedSource) {
  return source.type === 'image' ? source.asset : null;
}

// The store, Designer preview, and applied grid can briefly own different bitmaps.
// Release an image only after it has retired from all three roles.
function disposeRetiredImageSeedAsset(
  candidate: ImageSeedAsset | null,
  configuredSource: SeedSource,
  appliedSource: SeedSource,
  retainedImageSeedAsset: ImageSeedAsset | null,
) {
  if (
    !candidate ||
    candidate === retainedImageSeedAsset ||
    (configuredSource.type === 'image' &&
      candidate === configuredSource.asset) ||
    (appliedSource.type === 'image' &&
      candidate === appliedSource.asset)
  ) {
    return;
  }

  disposeImageSeedAsset(candidate);
}

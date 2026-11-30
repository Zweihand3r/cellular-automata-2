import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_PLANET_TILT } from '../constants/defaults';
import { MAX_LINEAGES } from '../constants/lineages';
import {
  REGION_A_VISUALIZATION_COLOR,
  REGION_B_VISUALIZATION_COLOR,
} from '../constants/regions';
import {
  compileAgeGradient,
  compileGradient,
  hexToRgb,
} from '../constants/visualPresets';
import {
  createBrushMask,
  createFixedPatternBrushMask,
} from '../simulation/brush/brushMasks';
import { createBrushStampPayload } from '../simulation/brush/brushStamp';
import { listenForFlySpeedScale } from '../simulation/camera/FlyCameraController';
import { useAutomataEngine } from '../simulation/engine/useAutomataEngine';
import { createNeighborhoodRuleMasks } from '../simulation/rules/ruleNeighborhood';
import { getMaximumActiveRuleStateCount } from '../simulation/rules/ruleSplit';
import type { SeedSource } from '../simulation/seeding/seedTypes';
import {
  selectLineageColorsActive,
  selectRegionBVisualLayers,
  useInstrumentStore,
} from '../state/useInstrumentStore';
import { useUiStore } from '../state/useUiStore';
import { useGridSelectionStore } from '../state/useGridSelectionStore';
import type { GridMetrics } from '../simulation/engine/engineTypes';
import type { SelectionContextMenuPoint } from '../simulation/engine/react/engineHookTypes';
import { SelectionCanvasContextMenu } from '../controls/components/domain/selection/SelectionCanvasContextMenu';
import './AutomataCanvas.css';

export function AutomataCanvas() {
  const [selectionMenu, setSelectionMenu] = useState<{
    point: SelectionContextMenuPoint;
    id: number;
  } | null>(null);
  const selectionMenuId = useRef(0);
  const openSelectionMenu = useCallback((point: SelectionContextMenuPoint) => {
    setSelectionMenu({ point, id: ++selectionMenuId.current });
  }, []);
  const currentSelectionMenuId = selectionMenu?.id;
  const closeSelectionMenu = useCallback(() => {
    setSelectionMenu((current) => current?.id === currentSelectionMenuId ? null : current);
  }, [currentSelectionMenuId]);
  const selectionBounds = useGridSelectionStore((state) => state.bounds);
  const selectionPreviewInView = useGridSelectionStore((state) => state.previewInView);
  const selectionPreviewVisible = useUiStore((state) => (
    (state.isControlPanelOpen || state.controlPanelMode === 'docked')
    && state.controlPanelMode !== 'undocked-toolbar'
    && state.activePanelScreen === 'home'
    && !state.collapsedSections.selection
  ));
  const setSelectionBounds = useGridSelectionStore((state) => state.setBounds);
  const setSelectionCapture = useGridSelectionStore((state) => state.setCapture);
  const setSelectionCaptureError = useGridSelectionStore((state) => state.setError);
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const speed = useInstrumentStore((state) => state.speed);
  const stepToken = useInstrumentStore((state) => state.stepToken);
  const burstToken = useInstrumentStore((state) => state.burstToken);
  const burstSteps = useInstrumentStore((state) => state.burstSteps);
  const seedApplyToken = useInstrumentStore((state) => state.seedApplyToken);
  const clearToken = useInstrumentStore((state) => state.clearToken);
  const canvasTransformToken = useInstrumentStore((state) => state.canvasTransformToken);
  const canvasTransformType = useInstrumentStore((state) => state.canvasTransformType);
  const lineageMutation = useInstrumentStore((state) => state.lineageMutation);
  const lineageMutationToken = useInstrumentStore((state) => state.lineageMutationToken);
  const activeCanvasTool = useInstrumentStore((state) => state.activeCanvasTool);
  const brushApplicationMode = useInstrumentStore((state) => state.brushApplicationMode);
  const brushStampMode = useInstrumentStore((state) => state.brushStampMode);
  const brushAgeStep = useInstrumentStore((state) => state.brushAgeStep);
  const brushTrailStep = useInstrumentStore((state) => state.brushTrailStep);
  const brushRefractoryState = useInstrumentStore(
    (state) => state.brushRefractoryState,
  );
  const brushShape = useInstrumentStore((state) => state.brushShape);
  const customBrushAvailable = useInstrumentStore((state) => state.customBrushAvailable);
  const customBrushPatternId = useInstrumentStore((state) => state.customBrushPatternId);
  const customBrushParameters = useInstrumentStore((state) => state.customBrushParameters);
  const customBrushSeedValue = useInstrumentStore((state) => state.customBrushSeedValue);
  const fixedBrushPattern = useInstrumentStore((state) => state.fixedBrushPattern);
  const previewVisible = useInstrumentStore((state) => state.previewVisible);
  const brushSize = useInstrumentStore((state) => state.brushSize);
  const brushSizeOverride = useInstrumentStore((state) => state.brushSizeOverride);
  const selectedLineageId = useInstrumentStore((state) => state.selectedLineageId);
  const lineages = useInstrumentStore((state) => state.lineages);
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const gridResolutionMode = useInstrumentStore((state) => state.gridResolutionMode);
  const manualGridColumns = useInstrumentStore((state) => state.manualGridColumns);
  const manualGridRows = useInstrumentStore((state) => state.manualGridRows);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const sceneForm = useInstrumentStore((state) => state.sceneForm);
  const cameraNavigation = useInstrumentStore((state) => state.cameraNavigation);
  const surfaceHeights = useInstrumentStore((state) => state.surfaceHeights);
  const surfaceType = useInstrumentStore((state) => state.surfaceType);
  const planetPlain = useInstrumentStore((state) => state.planetPlain);
  const surfaceSmoothness = useInstrumentStore((state) => state.surfaceSmoothness);
  const surfaceColorMode = useInstrumentStore((state) => state.surfaceColorMode);
  const surfaceColorSmoothness = useInstrumentStore((state) => state.surfaceColorSmoothness);
  const sceneGroundMode = useInstrumentStore((state) => state.sceneGroundMode);
  const scenePlatformThickness = useInstrumentStore((state) => state.scenePlatformThickness);
  const scenePlatformPadding = useInstrumentStore((state) => state.scenePlatformPadding);
  const sceneShadowQuality = useInstrumentStore((state) => state.sceneShadowQuality);
  const sceneNightAmount = useInstrumentStore((state) => state.sceneNightAmount);
  const sceneClayEnabled = useInstrumentStore((state) => state.sceneClayEnabled);
  const sceneBlackBackground = useInstrumentStore((state) => state.sceneBlackBackground);
  const sceneCameraProjection = useInstrumentStore((state) => state.sceneCameraProjection);
  const sceneCameraCommand = useInstrumentStore((state) => state.sceneCameraCommand);
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const viewportZoom = useInstrumentStore((state) => state.viewportZoom);
  const planetAtmosphereMode = useInstrumentStore((state) => state.planetAtmosphereMode);
  const planetSpinRpm = useInstrumentStore((state) => state.planetSpinRpm);
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const ruleSplit = useInstrumentStore((state) => state.ruleSplit);
  const isRegionVisualizationEnabled = useUiStore(
    (state) => state.isRegionVisualizationEnabled,
  );
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const fixedSeedPattern = useInstrumentStore((state) => state.fixedSeedPattern);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedRegion = useInstrumentStore((state) => state.seedRegion);
  const seedValue = useInstrumentStore((state) => state.seedValue);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
  const seedAgeStampRamp = useInstrumentStore((state) => state.seedAgeStampRamp);
  const seedLineageStampMode = useInstrumentStore((state) => state.seedLineageStampMode);
  const seedInverted = useInstrumentStore((state) => state.seedInverted);
  const imageSeedAsset = useInstrumentStore((state) => state.imageSeedAsset);
  const imageSeedFit = useInstrumentStore((state) => state.imageSeedFit);
  const imageSeedInterpretation = useInstrumentStore(
    (state) => state.imageSeedInterpretation,
  );
  const imageSeedMaskSource = useInstrumentStore(
    (state) => state.imageSeedMaskSource,
  );
  const imageSeedThreshold = useInstrumentStore(
    (state) => state.imageSeedThreshold,
  );
  const seedDesignerPreviewActive = useInstrumentStore((state) => state.seedDesignerPreviewActive);
  const seedPreviewInspectionMode = useInstrumentStore(
    (state) => state.seedPreviewInspectionMode,
  );
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const cellShape = useInstrumentStore((state) => state.cellShape);
  const cellSizing = useInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const monoColorEnabled = useInstrumentStore((state) => state.monoColorEnabled);
  const lineageColorEnabled = useInstrumentStore(selectLineageColorsActive);
  const deathLineagesEnabled = useInstrumentStore((state) => state.deathLineagesEnabled);
  const lineageMixAmount = useInstrumentStore((state) => state.lineageMixAmount);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const regionBVisualLayers = useInstrumentStore(selectRegionBVisualLayers);
  const visualOutputMode = useInstrumentStore((state) => state.visualOutputMode);
  const trailOnset = useInstrumentStore((state) => state.trailOnset);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailGradientStops = useInstrumentStore((state) => state.trailGradientStops);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const refractoryGradientStops = useInstrumentStore(
    (state) => state.refractoryGradientStops,
  );
  const glowEnabled = useInstrumentStore((state) => state.glowEnabled);
  const glowRadius = useInstrumentStore((state) => state.glowRadius);
  const persistenceAmount = useInstrumentStore((state) => state.persistenceAmount);
  const setViewportZoom = useInstrumentStore((state) => state.setViewportZoom);
  const effectiveBrushSize = brushSizeOverride ?? brushSize;
  const effectiveCanvasTool = displayMode === 'flat' && !seedDesignerPreviewActive ? activeCanvasTool : 'none';
  const effectiveSelectionEnabled = effectiveCanvasTool === 'selection';
  const effectiveBrushEnabled = effectiveCanvasTool === 'brush';
  const seedLineageIds = useMemo(() => {
    if (seedLineageStampMode === 'selected') {
      return [selectedLineageId];
    }

    return [
      selectedLineageId,
      ...lineages
        .map((lineage) => lineage.id)
        .filter((lineageId) => lineageId !== selectedLineageId),
    ];
  }, [lineages, seedLineageStampMode, selectedLineageId]);
  const ruleMasks = useMemo(
    () => createNeighborhoodRuleMasks(rule, ruleNeighborhoodMask),
    [rule, ruleNeighborhoodMask],
  );
  const ruleSplitSettings = useMemo(
    () => ({
      enabled: ruleSplit.enabled,
      selector: ruleSplit.selector,
      secondaryRuleMasks: createNeighborhoodRuleMasks(
        ruleSplit.secondaryRule,
        ruleNeighborhoodMask,
      ),
    }),
    [ruleNeighborhoodMask, ruleSplit],
  );
  const regionOverlaySettings = useMemo(
    () => ({
      visible: ruleSplit.enabled && isRegionVisualizationEnabled,
      regionAColor: hexToRgb(REGION_A_VISUALIZATION_COLOR),
      regionBColor: hexToRgb(REGION_B_VISUALIZATION_COLOR),
    }),
    [isRegionVisualizationEnabled, ruleSplit.enabled],
  );
  const gridResolution = useMemo(
    () => ({
      mode: gridResolutionMode,
      manualColumns: manualGridColumns,
      manualRows: manualGridRows,
    }),
    [gridResolutionMode, manualGridColumns, manualGridRows],
  );
  const patternSeedSettings = useMemo(
    () => ({
      ageStampMode: seedAgeStampMode,
      ageStampRamp: seedAgeStampRamp,
      inverted: seedInverted,
      patternId: seedPatternId,
      parameters: seedParameters,
      region: seedRegion,
      seedValue,
    }),
    [
      seedAgeStampMode,
      seedAgeStampRamp,
      seedInverted,
      seedParameters,
      seedPatternId,
      seedRegion,
      seedValue,
    ],
  );
  const seedSource = useMemo<SeedSource>(() => {
    if (seedModeId === 'image' && imageSeedAsset) {
      return {
        type: 'image',
        asset: imageSeedAsset,
        lineageIds: seedLineageIds,
        settings: {
          fit: imageSeedFit,
          interpretation: imageSeedInterpretation,
          inverted: seedInverted,
          maskSource: imageSeedMaskSource,
          threshold: imageSeedThreshold,
        },
      };
    }

    if (seedModeId === 'fixed') {
      return {
        type: 'fixed-pattern',
        lineageIds: seedLineageIds,
        settings: {
          ...fixedSeedPattern,
          ageStampMode: seedAgeStampMode,
          ageStampRamp: seedAgeStampRamp,
          seedValue,
        },
      };
    }

    return {
      type: 'pattern',
      lineageIds: seedLineageIds,
      settings: patternSeedSettings,
    };
  }, [
    fixedSeedPattern,
    imageSeedAsset,
    imageSeedFit,
    imageSeedInterpretation,
    imageSeedMaskSource,
    imageSeedThreshold,
    patternSeedSettings,
    seedInverted,
    seedLineageIds,
    seedModeId,
    seedAgeStampMode,
    seedAgeStampRamp,
    seedValue,
  ]);
  const seedSourceAvailable =
    seedModeId !== 'image' || imageSeedAsset !== null;
  const planetViewSettings = useMemo(
    () => ({
      atmosphereMode: planetAtmosphereMode,
      spinRpm: planetSpinRpm,
      tilt: DEFAULT_PLANET_TILT,
    }),
    [planetAtmosphereMode, planetSpinRpm],
  );
  const customBrushMask = useMemo(
    () =>
      customBrushAvailable
        ? createBrushMask(
            {
              patternId: customBrushPatternId,
              parameters: customBrushParameters,
              seedValue: customBrushSeedValue,
            },
            effectiveBrushSize,
          )
        : null,
    [
      effectiveBrushSize,
      customBrushAvailable,
      customBrushParameters,
      customBrushPatternId,
      customBrushSeedValue,
    ],
  );
  const fixedPatternBrushMask = useMemo(
    () => brushShape === 'pattern'
      ? createFixedPatternBrushMask(fixedBrushPattern)
      : null,
    [brushShape, fixedBrushPattern],
  );
  const brushMask = brushShape === 'custom'
    ? customBrushMask
    : brushShape === 'pattern'
      ? fixedPatternBrushMask
      : null;
  const brushStampPayload = useMemo(
    () => createBrushStampPayload({
      ageLength,
      trailLength,
      settings: {
        ageStep: brushAgeStep,
        trailLoop,
        trailOnset,
        trailStep: brushTrailStep,
        mode: brushStampMode,
        refractoryState: brushRefractoryState,
      },
      stateCount: getMaximumActiveRuleStateCount(rule.stateCount, ruleSplit),
    }),
    [
      ageLength,
      brushAgeStep,
      brushTrailStep,
      brushRefractoryState,
      brushStampMode,
      trailLength,
      trailLoop,
      trailOnset,
      rule.stateCount,
      ruleSplit,
    ],
  );
  const visualSettings = useMemo(
    () => {
      return {
        ageGradient: compileAgeGradient(ageGradientStops, ageLength),
        ageLoop,
        cellShape,
        cellSizing,
        cellSizingEnabled,
        surfaceHeights,
        surfaceType,
        planetPlain,
        surfaceSmoothness,
        surfaceColorMode,
        surfaceColorSmoothness,
        sceneGroundMode,
        scenePlatformThickness,
        scenePlatformPadding,
        sceneShadowQuality,
        sceneNightAmount,
        sceneClayEnabled,
        sceneCameraProjection,
        indexedLineageCount: lineages.length,
        lineageColorEnabled,
        deathLineagesEnabled,
        lineageMixAmount,
        backgroundColor: hexToRgb(backgroundColor),
        lineageColors: Array.from({ length: MAX_LINEAGES }, (_, id) => {
          const lineage = lineages.find((candidate) => candidate.id === id);

          return hexToRgb(lineage?.color ?? lineages[0]?.color ?? '#ffffff');
        }),
        trailGradient: compileAgeGradient(trailGradientStops, trailLength),
        trailLength,
        trailLoop,
        trailOnset,
        refractoryGradient: compileGradient(refractoryGradientStops),
        stateCount: rule.stateCount,
        glowEnabled,
        glowRadius,
        monoColor: hexToRgb(monoColor),
        monoColorEnabled,
        outputMode: visualOutputMode,
        persistenceAmount,
        regionBVisualLayers,
        visualLayers,
      };
    },
    [
      ageGradientStops,
      ageLength,
      ageLoop,
      backgroundColor,
      cellShape,
      cellSizing,
      cellSizingEnabled,
      surfaceHeights,
      surfaceType,
      planetPlain,
      surfaceSmoothness,
      surfaceColorMode,
      surfaceColorSmoothness,
      sceneGroundMode,
      scenePlatformThickness,
      scenePlatformPadding,
      sceneShadowQuality,
      sceneNightAmount,
      sceneClayEnabled,
      sceneCameraProjection,
      trailGradientStops,
      trailLength,
      trailLoop,
      deathLineagesEnabled,
      glowEnabled,
      glowRadius,
      lineages,
      lineageColorEnabled,
      lineageMixAmount,
      monoColor,
      monoColorEnabled,
      visualOutputMode,
      refractoryGradientStops,
      rule.stateCount,
      persistenceAmount,
      trailOnset,
      regionBVisualLayers,
      visualLayers,
    ],
  );

  const canvasRef = useAutomataEngine({
    cellSize,
    gridResolution,
    activeCanvasTool: effectiveCanvasTool,
    brushApplicationMode,
    brushStampPayload,
    brushShape,
    brushMask,
    previewVisible,
    brushSize: effectiveBrushSize,
    selectedLineageId,
    seedSource,
    seedSourceAvailable,
    retainedImageSeedAsset: imageSeedAsset,
    displayMode,
    sceneForm,
    sceneBlackBackground,
    cameraNavigation,
    sceneCameraCommand,
    planetViewSettings,
    burstSteps,
    burstToken,
    clearToken,
    canvasTransformToken,
    canvasTransformType,
    lineageMutation,
    lineageMutationToken,
    isPlaying,
    onGridMetricsChange: handleGridMetricsChange,
    selectionBounds,
    selectionPreviewVisible: selectionPreviewVisible && selectionPreviewInView,
    onSelectionBoundsChange: setSelectionBounds,
    onSelectionContextMenu: openSelectionMenu,
    onSelectionCapture: setSelectionCapture,
    onSelectionCaptureError: setSelectionCaptureError,
    seedApplyToken,
    seedPreviewInspectionMode,
    seedPreviewVisible:
      seedDesignerPreviewActive &&
      (seedModeId !== 'image' || Boolean(imageSeedAsset)),
    ruleMasks,
    ruleSplitSettings,
    regionOverlaySettings,
    speed,
    stepToken,
    viewportZoom,
    visualSettings,
    wrapGrid,
    onViewportZoomChange: setViewportZoom,
  });

  // A wheel turn during 2.5D flight scales the stored fly speed.
  useEffect(() => listenForFlySpeedScale(canvasRef.current, (factor) => {
    const state = useInstrumentStore.getState();
    state.setFlyCameraSpeed(Math.round(state.cameraNavigation.speed * factor * 100) / 100);
  }), [canvasRef]);
  const canvasClassName = [
    'automata-canvas',
    effectiveBrushEnabled ? 'is-brush-enabled' : '',
    effectiveSelectionEnabled ? 'is-selection-enabled' : '',
    displayMode === 'flat' && !effectiveBrushEnabled && !effectiveSelectionEnabled
      && viewportZoom > 1 ? 'is-view-pannable' : '',
    effectiveBrushEnabled && !previewVisible ? 'is-brush-crosshair-visible' : '',
    effectiveBrushEnabled && previewVisible ? 'is-brush-preview-visible' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className="canvas-stage" aria-label="Living cellular automata canvas">
      <canvas
        ref={canvasRef}
        className={canvasClassName}
        aria-label="Shader-rendered cellular automata grid"
        tabIndex={-1}
      />
      {selectionMenu && <SelectionCanvasContextMenu key={selectionMenu.id}
        point={selectionMenu.point} canvasRef={canvasRef} onClose={closeSelectionMenu} />}
    </section>
  );
}

function handleGridMetricsChange(metrics: GridMetrics) {
  useInstrumentStore.getState().setGridMetrics(metrics);
  useGridSelectionStore.getState().setGridDimensions(metrics.columns, metrics.rows);
}

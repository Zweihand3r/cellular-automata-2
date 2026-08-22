import { useMemo } from 'react';
import { DEFAULT_PLANET_DISTANCE, DEFAULT_PLANET_TILT } from '../constants/defaults';
import { MAX_LINEAGES } from '../constants/lineages';
import {
  compileAgeGradient,
  compileGradient,
  hexToRgb,
} from '../constants/visualPresets';
import { visualLayersToLegacyShadingMode } from '../visual/visualLayerCompatibility';
import {
  createBrushMask,
  createFixedPatternBrushMask,
} from '../simulation/brush/brushMasks';
import { createBrushStampPayload } from '../simulation/brush/brushStamp';
import { useAutomataEngine } from '../simulation/engine/useAutomataEngine';
import { createNeighborhoodRuleMasks } from '../simulation/rules/ruleNeighborhood';
import type { SeedSource } from '../simulation/seeding/seedTypes';
import {
  selectLineageColorsActive,
  useInstrumentStore,
} from '../state/useInstrumentStore';
import './AutomataCanvas.css';

export function AutomataCanvas() {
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
  const brushEnabled = useInstrumentStore((state) => state.brushEnabled);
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
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const viewportZoom = useInstrumentStore((state) => state.viewportZoom);
  const planetAtmosphereMode = useInstrumentStore((state) => state.planetAtmosphereMode);
  const planetMapWidth = useInstrumentStore((state) => state.planetMapWidth);
  const planetProjection = useInstrumentStore((state) => state.planetProjection);
  const planetSpinRpm = useInstrumentStore((state) => state.planetSpinRpm);
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const fixedSeedPattern = useInstrumentStore((state) => state.fixedSeedPattern);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedRegion = useInstrumentStore((state) => state.seedRegion);
  const seedValue = useInstrumentStore((state) => state.seedValue);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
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
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const lineageColorEnabled = useInstrumentStore(selectLineageColorsActive);
  const deathLineagesEnabled = useInstrumentStore((state) => state.deathLineagesEnabled);
  const lineageMixAmount = useInstrumentStore((state) => state.lineageMixAmount);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const shadingMode = visualLayersToLegacyShadingMode(visualLayers);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailGradientStops = useInstrumentStore((state) => state.trailGradientStops);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const refractoryGradientStops = useInstrumentStore(
    (state) => state.refractoryGradientStops,
  );
  const experimentalGlowEnabled = useInstrumentStore((state) => state.experimentalGlowEnabled);
  const experimentalGlowRadius = useInstrumentStore((state) => state.experimentalGlowRadius);
  const persistenceAmount = useInstrumentStore((state) => state.persistenceAmount);
  const setGridMetrics = useInstrumentStore((state) => state.setGridMetrics);
  const setViewportZoom = useInstrumentStore((state) => state.setViewportZoom);
  const effectiveBrushSize = brushSizeOverride ?? brushSize;
  const effectiveBrushEnabled = displayMode === 'flat' && brushEnabled;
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
      inverted: seedInverted,
      patternId: seedPatternId,
      parameters: seedParameters,
      region: seedRegion,
      seedValue,
    }),
    [
      seedAgeStampMode,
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
    seedValue,
  ]);
  const seedSourceAvailable =
    seedModeId !== 'image' || imageSeedAsset !== null;
  const planetViewSettings = useMemo(
    () => ({
      atmosphereMode: planetAtmosphereMode,
      distance: DEFAULT_PLANET_DISTANCE,
      mapWidth: planetMapWidth,
      projection: planetProjection,
      spinRpm: planetSpinRpm,
      tilt: DEFAULT_PLANET_TILT,
    }),
    [planetAtmosphereMode, planetMapWidth, planetProjection, planetSpinRpm],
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
    () => createFixedPatternBrushMask(fixedBrushPattern),
    [fixedBrushPattern],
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
        trailStep: brushTrailStep,
        mode: brushStampMode,
        refractoryState: brushRefractoryState,
      },
      stateCount: rule.stateCount,
    }),
    [
      ageLength,
      brushAgeStep,
      brushTrailStep,
      brushRefractoryState,
      brushStampMode,
      trailLength,
      trailLoop,
      rule.stateCount,
    ],
  );
  const visualSettings = useMemo(
    () => {
      const disablesPersistence = [
        'decay',
        'lifecycle',
        'refractory',
      ].includes(shadingMode);

      return {
        ageGradient: compileAgeGradient(ageGradientStops, ageLength),
        ageLoop,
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
        trailLoop,
        refractoryGradient: compileGradient(refractoryGradientStops),
        stateCount: rule.stateCount,
        experimentalGlowEnabled: experimentalGlowEnabled && shadingMode !== 'decay',
        experimentalGlowRadius,
        monoColor: hexToRgb(monoColor),
        persistenceAmount: disablesPersistence ? 0 : persistenceAmount,
        visualMode:
          shadingMode === 'mono'
            ? 0
            : shadingMode === 'age'
              ? 1
              : shadingMode === 'lifecycle'
                ? 2
                : shadingMode === 'decay'
                  ? 3
                  : shadingMode === 'refractory'
                    ? 4
                    : 0,
      };
    },
    [
      ageGradientStops,
      ageLength,
      ageLoop,
      backgroundColor,
      trailGradientStops,
      trailLength,
      trailLoop,
      deathLineagesEnabled,
      experimentalGlowEnabled,
      experimentalGlowRadius,
      lineages,
      lineageColorEnabled,
      lineageMixAmount,
      monoColor,
      refractoryGradientStops,
      rule.stateCount,
      shadingMode,
      persistenceAmount,
    ],
  );

  const canvasRef = useAutomataEngine({
    cellSize,
    gridResolution,
    brushEnabled: effectiveBrushEnabled,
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
    planetViewSettings,
    burstSteps,
    burstToken,
    clearToken,
    canvasTransformToken,
    canvasTransformType,
    lineageMutation,
    lineageMutationToken,
    isPlaying,
    onGridMetricsChange: setGridMetrics,
    seedApplyToken,
    seedPreviewInspectionMode,
    seedPreviewVisible:
      seedDesignerPreviewActive &&
      displayMode === 'flat' &&
      (seedModeId !== 'image' || Boolean(imageSeedAsset)),
    ruleMasks,
    speed,
    stepToken,
    viewportZoom,
    visualSettings,
    wrapGrid,
    onViewportZoomChange: setViewportZoom,
  });
  const canvasClassName = [
    'automata-canvas',
    effectiveBrushEnabled ? 'is-brush-enabled' : '',
    displayMode === 'flat' && !effectiveBrushEnabled && viewportZoom > 1 ? 'is-view-pannable' : '',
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
      />
    </section>
  );
}

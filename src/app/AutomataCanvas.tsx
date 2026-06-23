import { useMemo } from 'react';
import { MAX_LINEAGES } from '../constants/lineages';
import { compileAgeGradient, hexToRgb } from '../constants/visualPresets';
import { createBrushMask } from '../simulation/brush/brushMasks';
import { useAutomataEngine } from '../simulation/engine/useAutomataEngine';
import { createRuleMasks } from '../simulation/rules/lifeLikeRule';
import { useInstrumentStore } from '../state/useInstrumentStore';

export function AutomataCanvas() {
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const speed = useInstrumentStore((state) => state.speed);
  const stepToken = useInstrumentStore((state) => state.stepToken);
  const burstToken = useInstrumentStore((state) => state.burstToken);
  const burstSteps = useInstrumentStore((state) => state.burstSteps);
  const seedApplyToken = useInstrumentStore((state) => state.seedApplyToken);
  const clearToken = useInstrumentStore((state) => state.clearToken);
  const lineageCleanupToken = useInstrumentStore((state) => state.lineageCleanupToken);
  const lineageCleanupLineageId = useInstrumentStore((state) => state.lineageCleanupLineageId);
  const brushEnabled = useInstrumentStore((state) => state.brushEnabled);
  const brushApplicationMode = useInstrumentStore((state) => state.brushApplicationMode);
  const brushShape = useInstrumentStore((state) => state.brushShape);
  const customBrushAvailable = useInstrumentStore((state) => state.customBrushAvailable);
  const customBrushPatternId = useInstrumentStore((state) => state.customBrushPatternId);
  const customBrushParameters = useInstrumentStore((state) => state.customBrushParameters);
  const customBrushSeedValue = useInstrumentStore((state) => state.customBrushSeedValue);
  const previewVisible = useInstrumentStore((state) => state.previewVisible);
  const brushSize = useInstrumentStore((state) => state.brushSize);
  const brushSizeOverride = useInstrumentStore((state) => state.brushSizeOverride);
  const selectedLineageId = useInstrumentStore((state) => state.selectedLineageId);
  const lineages = useInstrumentStore((state) => state.lineages);
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const viewportZoom = useInstrumentStore((state) => state.viewportZoom);
  const rule = useInstrumentStore((state) => state.rule);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedValue = useInstrumentStore((state) => state.seedValue);
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const decayAliveColor = useInstrumentStore((state) => state.decayAliveColor);
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const neighborAliveColor = useInstrumentStore((state) => state.neighborAliveColor);
  const neighborCountTarget = useInstrumentStore((state) => state.neighborCountTarget);
  const lineageColorEnabled = useInstrumentStore((state) => state.lineageColorEnabled);
  const lineageMixAmount = useInstrumentStore((state) => state.lineageMixAmount);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const eventGradientStops = useInstrumentStore((state) => state.eventGradientStops);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const neighborGradientStops = useInstrumentStore((state) => state.neighborGradientStops);
  const decayGradientStops = useInstrumentStore((state) => state.decayGradientStops);
  const decayLength = useInstrumentStore((state) => state.decayLength);
  const decayLoop = useInstrumentStore((state) => state.decayLoop);
  const experimentalGlowEnabled = useInstrumentStore((state) => state.experimentalGlowEnabled);
  const experimentalGlowRadius = useInstrumentStore((state) => state.experimentalGlowRadius);
  const trailAmount = useInstrumentStore((state) => state.trailAmount);
  const setGridMetrics = useInstrumentStore((state) => state.setGridMetrics);
  const setViewportZoom = useInstrumentStore((state) => state.setViewportZoom);
  const effectiveBrushSize = brushSizeOverride ?? brushSize;
  const ruleMasks = useMemo(() => createRuleMasks(rule), [rule]);
  const seedSettings = useMemo(
    () => ({
      patternId: seedPatternId,
      parameters: seedParameters,
      seedValue,
    }),
    [seedParameters, seedPatternId, seedValue],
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
  const visualSettings = useMemo(
    () => {
      const disablesTrails =
        shadingMode === 'event' ||
        shadingMode === 'decay' ||
        (shadingMode === 'neighbor-count' && neighborCountTarget === 'dead');

      return {
        ageGradient: compileAgeGradient(ageGradientStops, ageLength),
        ageLoop,
        lineageColorEnabled,
        lineageMixAmount,
        backgroundColor: hexToRgb(backgroundColor),
        lineageColors: Array.from({ length: MAX_LINEAGES }, (_, id) => {
          const lineage = lineages.find((candidate) => candidate.id === id);

          return hexToRgb(lineage?.color ?? lineages[0]?.color ?? '#ffffff');
        }),
        neighborGradient: compileAgeGradient(neighborGradientStops, 8),
        decayGradient: compileAgeGradient(decayGradientStops, decayLength),
        decayLoop,
        decayAliveColor: hexToRgb(decayAliveColor),
        experimentalGlowEnabled: experimentalGlowEnabled && shadingMode !== 'decay',
        experimentalGlowRadius,
        eventGradient: compileAgeGradient(eventGradientStops, 1),
        monoColor: hexToRgb(monoColor),
        neighborAliveColor: hexToRgb(neighborAliveColor),
        neighborCountTarget: neighborCountTarget === 'alive' ? 0 : 1,
        trailAmount: disablesTrails ? 0 : trailAmount,
        visualMode:
          shadingMode === 'mono'
            ? 0
            : shadingMode === 'event'
              ? 1
            : shadingMode === 'age'
              ? 2
              : shadingMode === 'decay'
                ? 3
                : 4,
      };
    },
    [
      ageGradientStops,
      ageLength,
      ageLoop,
      backgroundColor,
      decayAliveColor,
      decayGradientStops,
      decayLength,
      decayLoop,
      experimentalGlowEnabled,
      experimentalGlowRadius,
      eventGradientStops,
      lineages,
      lineageColorEnabled,
      lineageMixAmount,
      monoColor,
      neighborAliveColor,
      neighborCountTarget,
      neighborGradientStops,
      shadingMode,
      trailAmount,
    ],
  );

  const canvasRef = useAutomataEngine({
    cellSize,
    brushEnabled,
    brushApplicationMode,
    brushShape,
    customBrushMask,
    previewVisible,
    brushSize: effectiveBrushSize,
    selectedLineageId,
    burstSteps,
    burstToken,
    clearToken,
    lineageCleanupLineageId,
    lineageCleanupToken,
    isPlaying,
    onGridMetricsChange: setGridMetrics,
    seedApplyToken,
    seedSettings,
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
    brushEnabled ? 'is-brush-enabled' : '',
    !brushEnabled && viewportZoom > 1 ? 'is-view-pannable' : '',
    brushEnabled && !previewVisible ? 'is-brush-crosshair-visible' : '',
    brushEnabled && previewVisible ? 'is-brush-preview-visible' : '',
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

import { useEffect, useMemo } from 'react';
import { MAX_LINEAGES } from '../constants/lineages';
import {
  compileAgeGradient,
  compileGradient,
} from '../constants/visualPresets';
import { listenForFlySpeedScale } from '../simulation/camera/FlyCameraController';
import { useVolumeAutomataEngine } from '../simulation/volume/engine/react/useVolumeAutomataEngine';
import type {
  VolumeEngineCommandTokens,
  VolumeEngineSettings,
  VolumePlaybackSettings,
} from '../simulation/volume/engine/volumeEngineTypes';
import { useVolumeInstrumentStore } from '../state/useVolumeInstrumentStore';
import './VolumeAutomataCanvas.css';

export function VolumeAutomataCanvas() {
  const ageGradientStops = useVolumeInstrumentStore(
    (state) => state.ageGradientStops,
  );
  const ageLength = useVolumeInstrumentStore((state) => state.ageLength);
  const ageLoop = useVolumeInstrumentStore((state) => state.ageLoop);
  const autoRotate = useVolumeInstrumentStore((state) => state.autoRotate);
  const backgroundColor = useVolumeInstrumentStore(
    (state) => state.backgroundColor,
  );
  const boundsVisible = useVolumeInstrumentStore(
    (state) => state.boundsVisible,
  );
  const shadowQuality = useVolumeInstrumentStore(
    (state) => state.shadowQuality,
  );
  const groundEnabled = useVolumeInstrumentStore(
    (state) => state.groundEnabled,
  );
  const groundLift = useVolumeInstrumentStore((state) => state.groundLift);
  const clayEnabled = useVolumeInstrumentStore((state) => state.clayEnabled);
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const burstSteps = useVolumeInstrumentStore((state) => state.burstSteps);
  const burstToken = useVolumeInstrumentStore((state) => state.burstToken);
  const cameraResetToken = useVolumeInstrumentStore(
    (state) => state.cameraResetToken,
  );
  const cellSizing = useVolumeInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useVolumeInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const clearToken = useVolumeInstrumentStore((state) => state.clearToken);
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const flyCameraAcceleration = useVolumeInstrumentStore(
    (state) => state.flyCameraAcceleration,
  );
  const flyCameraBraking = useVolumeInstrumentStore(
    (state) => state.flyCameraBraking,
  );
  const flyCameraSpeed = useVolumeInstrumentStore(
    (state) => state.flyCameraSpeed,
  );
  const isPlaying = useVolumeInstrumentStore((state) => state.isPlaying);
  const lineageColorEnabled = useVolumeInstrumentStore(
    (state) => state.lineageColorEnabled,
  );
  const lineageMixAmount = useVolumeInstrumentStore(
    (state) => state.lineageMixAmount,
  );
  const lineageMutation = useVolumeInstrumentStore(
    (state) => state.lineageMutation,
  );
  const lineageMutationToken = useVolumeInstrumentStore(
    (state) => state.lineageMutationToken,
  );
  const lineages = useVolumeInstrumentStore((state) => state.lineages);
  const monoColor = useVolumeInstrumentStore((state) => state.monoColor);
  const monoColorEnabled = useVolumeInstrumentStore(
    (state) => state.monoColorEnabled,
  );
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const refractoryGradientStops = useVolumeInstrumentStore(
    (state) => state.refractoryGradientStops,
  );
  const seedApplyToken = useVolumeInstrumentStore(
    (state) => state.seedApplyToken,
  );
  const seedAgeStampMode = useVolumeInstrumentStore(
    (state) => state.seedAgeStampMode,
  );
  const seedAgeStampRamp = useVolumeInstrumentStore(
    (state) => state.seedAgeStampRamp,
  );
  const seedDesignerPreviewActive = useVolumeInstrumentStore(
    (state) => state.seedDesignerPreviewActive,
  );
  const seedInverted = useVolumeInstrumentStore(
    (state) => state.seedInverted,
  );
  const seedInspectionAxis = useVolumeInstrumentStore(
    (state) => state.seedInspectionAxis,
  );
  const seedInspectionMode = useVolumeInstrumentStore(
    (state) => state.seedInspectionMode,
  );
  const seedInspectionPosition = useVolumeInstrumentStore(
    (state) => state.seedInspectionPosition,
  );
  const seedLineageStampMode = useVolumeInstrumentStore(
    (state) => state.seedLineageStampMode,
  );
  const seedParameters = useVolumeInstrumentStore(
    (state) => state.seedParameters,
  );
  const seedPatternId = useVolumeInstrumentStore(
    (state) => state.seedPatternId,
  );
  const seedRegion = useVolumeInstrumentStore(
    (state) => state.seedRegion,
  );
  const seedValue = useVolumeInstrumentStore((state) => state.seedValue);
  const speed = useVolumeInstrumentStore((state) => state.speed);
  const stateCount = useVolumeInstrumentStore((state) => state.stateCount);
  const stepToken = useVolumeInstrumentStore((state) => state.stepToken);
  const survival = useVolumeInstrumentStore((state) => state.survival);
  const trailGradientStops = useVolumeInstrumentStore(
    (state) => state.trailGradientStops,
  );
  const trailLength = useVolumeInstrumentStore((state) => state.trailLength);
  const trailLoop = useVolumeInstrumentStore((state) => state.trailLoop);
  const trailOnset = useVolumeInstrumentStore((state) => state.trailOnset);
  const visualLayers = useVolumeInstrumentStore((state) => state.visualLayers);
  const worldShape = useVolumeInstrumentStore((state) => state.worldShape);
  const wrapVolume = useVolumeInstrumentStore((state) => state.wrapVolume);
  const selectedLineageId = useVolumeInstrumentStore(
    (state) => state.selectedLineageId,
  );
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
  const engineSettings = useMemo<VolumeEngineSettings>(
    () => ({
      ageGradient: compileAgeGradient(ageGradientStops, ageLength),
      ageLoop,
      autoRotate,
      cellSizing,
      cellSizingEnabled,
      backgroundColor,
      boundsVisible,
      shadowQuality,
      groundEnabled,
      groundLift,
      clayEnabled,
      birth,
      gridDimensions,
      flyCameraAcceleration,
      flyCameraBraking,
      flyCameraSpeed,
      indexedLineageCount: lineages.length,
      lineageColorEnabled,
      lineageColors: Array.from(
        { length: MAX_LINEAGES },
        (_, lineageId) => (
          lineages.find((lineage) => lineage.id === lineageId)?.color ??
          lineages[0]?.color ??
          '#ffffff'
        ),
      ),
      lineageMixAmount,
      monoColor,
      monoColorEnabled,
      neighborhoodId,
      refractoryGradient: compileGradient(refractoryGradientStops),
      seedLineageIds,
      seedAgeStampMode,
      seedAgeStampRamp,
      seedDesignerPreviewActive,
      seedInverted,
      seedInspectionAxis,
      seedInspectionMode,
      seedInspectionPosition,
      seedParameters,
      seedPatternId,
      seedRegion,
      seedValue,
      selectedLineageId,
      stateCount,
      survival,
      trailGradient: compileAgeGradient(trailGradientStops, trailLength),
      trailLoop,
      trailOnset,
      visualLayers,
      worldShape,
      wrapVolume,
    }),
    [
      ageGradientStops,
      ageLength,
      ageLoop,
      autoRotate,
      cellSizing,
      cellSizingEnabled,
      backgroundColor,
      boundsVisible,
      shadowQuality,
      groundEnabled,
      groundLift,
      clayEnabled,
      birth,
      gridDimensions,
      flyCameraAcceleration,
      flyCameraBraking,
      flyCameraSpeed,
      lineageColorEnabled,
      lineageMixAmount,
      lineages,
      monoColor,
      monoColorEnabled,
      neighborhoodId,
      refractoryGradientStops,
      seedLineageIds,
      seedAgeStampMode,
      seedAgeStampRamp,
      seedDesignerPreviewActive,
      seedInverted,
      seedInspectionAxis,
      seedInspectionMode,
      seedInspectionPosition,
      seedParameters,
      seedPatternId,
      seedRegion,
      seedValue,
      selectedLineageId,
      stateCount,
      survival,
      trailGradientStops,
      trailLength,
      trailLoop,
      trailOnset,
      visualLayers,
      worldShape,
      wrapVolume,
    ],
  );
  const playback = useMemo<VolumePlaybackSettings>(
    () => ({ isPlaying, speed }),
    [isPlaying, speed],
  );
  const commandTokens = useMemo<VolumeEngineCommandTokens>(
    () => ({
      burst: burstToken,
      burstSteps,
      cameraReset: cameraResetToken,
      clear: clearToken,
      lineageMutation,
      lineageMutationToken,
      seedApply: seedApplyToken,
      step: stepToken,
    }),
    [
      burstSteps,
      burstToken,
      cameraResetToken,
      clearToken,
      lineageMutation,
      lineageMutationToken,
      seedApplyToken,
      stepToken,
    ],
  );
  const canvasRef = useVolumeAutomataEngine(
    engineSettings,
    playback,
    commandTokens,
  );

  // A wheel turn during flight scales the stored fly speed.
  useEffect(() => listenForFlySpeedScale(canvasRef.current, (factor) => {
    const state = useVolumeInstrumentStore.getState();
    state.setFlyCameraSpeed(Math.round(state.flyCameraSpeed * factor * 100) / 100);
  }), [canvasRef]);

  return (
    <section
      className="volume-canvas-stage"
      aria-label="Three-dimensional cellular automata instrument"
    >
      <canvas
        ref={canvasRef}
        className="volume-automata-canvas"
        aria-label="Three-dimensional voxel cellular automata"
      />
    </section>
  );
}

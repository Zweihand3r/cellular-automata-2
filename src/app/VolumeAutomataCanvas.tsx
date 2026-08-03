import { useMemo } from 'react';
import { MAX_LINEAGES } from '../constants/lineages';
import {
  compileAgeGradient,
  compileGradient,
} from '../constants/visualPresets';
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
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const burstSteps = useVolumeInstrumentStore((state) => state.burstSteps);
  const burstToken = useVolumeInstrumentStore((state) => state.burstToken);
  const cameraResetToken = useVolumeInstrumentStore(
    (state) => state.cameraResetToken,
  );
  const cameraMode = useVolumeInstrumentStore((state) => state.cameraMode);
  const clearToken = useVolumeInstrumentStore((state) => state.clearToken);
  const colorMode = useVolumeInstrumentStore((state) => state.colorMode);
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
  const liveColor = useVolumeInstrumentStore((state) => state.liveColor);
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const refractoryAliveColor = useVolumeInstrumentStore(
    (state) => state.refractoryAliveColor,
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
  const voxelAgeSizingMode = useVolumeInstrumentStore(
    (state) => state.voxelAgeSizingMode,
  );
  const voxelFill = useVolumeInstrumentStore((state) => state.voxelFill);
  const voxelMinFill = useVolumeInstrumentStore(
    (state) => state.voxelMinFill,
  );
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
      cameraMode,
      backgroundColor,
      boundsVisible,
      birth,
      colorMode,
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
      liveColor,
      neighborhoodId,
      refractoryAliveColor,
      refractoryGradient: compileGradient(refractoryGradientStops),
      seedLineageIds,
      seedAgeStampMode,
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
      voxelAgeSizingMode,
      voxelFill,
      voxelMinFill,
      worldShape,
      wrapVolume,
    }),
    [
      ageGradientStops,
      ageLength,
      ageLoop,
      autoRotate,
      cameraMode,
      backgroundColor,
      boundsVisible,
      birth,
      colorMode,
      gridDimensions,
      flyCameraAcceleration,
      flyCameraBraking,
      flyCameraSpeed,
      lineageColorEnabled,
      lineageMixAmount,
      lineages,
      liveColor,
      neighborhoodId,
      refractoryAliveColor,
      refractoryGradientStops,
      seedLineageIds,
      seedAgeStampMode,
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
      voxelAgeSizingMode,
      voxelFill,
      voxelMinFill,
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

  return (
    <section
      className="volume-canvas-stage"
      aria-label="Three-dimensional cellular automata instrument"
    >
      <canvas
        ref={canvasRef}
        className={cameraMode === 'fly'
          ? 'volume-automata-canvas is-fly-camera'
          : 'volume-automata-canvas'}
        aria-label="Three-dimensional voxel cellular automata"
      />
    </section>
  );
}

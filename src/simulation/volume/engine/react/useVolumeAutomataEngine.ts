import { useEffect, useRef, type RefObject } from 'react';
import { MAX_STEPS_PER_FRAME } from '../../../../constants/defaults';
import { runBurstCommand } from '../../../playback/runBurstCommand';
import { VolumeAutomataEngine } from '../VolumeAutomataEngine';
import type {
  VolumeEngineCommandTokens,
  VolumeEngineSettings,
  VolumePlaybackSettings,
} from '../volumeEngineTypes';
import { startVolumeEnginePlaybackLoop } from './volumeEnginePlayback';
import {
  registerCanvasExportSource,
  updateCanvasExportSize,
} from '../../../../state/useCanvasExportStore';

export function useVolumeAutomataEngine(
  settings: VolumeEngineSettings,
  playback: VolumePlaybackSettings,
  commandTokens: VolumeEngineCommandTokens,
): RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<VolumeAutomataEngine | null>(null);
  const frameRef = useRef<number | null>(null);
  const burstFrameRef = useRef<number | null>(null);
  const burstStepsRef = useRef(commandTokens.burstSteps);
  const initialSettingsRef = useRef(settings);
  const playbackRef = useRef(playback);
  const handledCommandTokensRef = useRef({ ...commandTokens });

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const engine = new VolumeAutomataEngine({
      canvas,
      ...initialSettingsRef.current,
    });
    engineRef.current = engine;
    const unregisterCanvasExport = registerCanvasExportSource({
      canvas,
      instrumentMode: '3d',
      captureImage: (settings) => engine.captureImage(settings),
      setRecordingPresentation: (active) => engine.setRecordingPresentation(active),
    });

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      engine.resize(width, height);
      updateCanvasExportSize(canvas);
    });
    resizeObserver.observe(canvas);

    const stopPlaybackLoop = startVolumeEnginePlaybackLoop({
      controlsRef: playbackRef,
      engine,
      frameRef,
    });

    return () => {
      stopPlaybackLoop();
      resizeObserver.disconnect();
      unregisterCanvasExport();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setSettings(settings);
  }, [settings]);

  useEffect(() => {
    playbackRef.current = playback;
  }, [playback]);

  useEffect(() => {
    burstStepsRef.current = commandTokens.burstSteps;
  }, [commandTokens.burstSteps]);

  useEffect(() => {
    const engine = engineRef.current;
    const handledTokens = handledCommandTokensRef.current;

    if (
      !engine ||
      commandTokens.burst === handledTokens.burst ||
      playbackRef.current.isPlaying
    ) {
      return undefined;
    }

    handledTokens.burst = commandTokens.burst;

    return runBurstCommand({
      burstFrameRef,
      burstStepsRef,
      controlsRef: playbackRef,
      engineRef,
      stepsPerFrame: MAX_STEPS_PER_FRAME,
    });
  }, [commandTokens.burst]);

  useEffect(() => {
    const engine = engineRef.current;
    const handledTokens = handledCommandTokensRef.current;

    if (!engine || commandTokens.cameraReset === handledTokens.cameraReset) {
      return;
    }

    handledTokens.cameraReset = commandTokens.cameraReset;
    engine.resetCamera();
  }, [commandTokens.cameraReset]);

  useEffect(() => {
    const engine = engineRef.current;
    const handledTokens = handledCommandTokensRef.current;

    if (!engine || commandTokens.clear === handledTokens.clear) {
      return;
    }

    handledTokens.clear = commandTokens.clear;
    engine.clear();
  }, [commandTokens.clear]);

  useEffect(() => {
    const engine = engineRef.current;
    const handledTokens = handledCommandTokensRef.current;

    if (
      !engine ||
      !commandTokens.lineageMutation ||
      commandTokens.lineageMutationToken ===
        handledTokens.lineageMutationToken
    ) {
      return;
    }

    handledTokens.lineageMutation = commandTokens.lineageMutation;
    handledTokens.lineageMutationToken =
      commandTokens.lineageMutationToken;
    engine.applyLineageMutation(commandTokens.lineageMutation);
  }, [
    commandTokens.lineageMutation,
    commandTokens.lineageMutationToken,
  ]);

  useEffect(() => {
    const engine = engineRef.current;
    const handledTokens = handledCommandTokensRef.current;

    if (!engine || commandTokens.seedApply === handledTokens.seedApply) {
      return;
    }

    handledTokens.seedApply = commandTokens.seedApply;
    engine.applySeed(settings);
  }, [commandTokens.seedApply, settings]);

  useEffect(() => {
    const engine = engineRef.current;
    const handledTokens = handledCommandTokensRef.current;
    const pendingSteps = commandTokens.step - handledTokens.step;

    if (!engine || pendingSteps <= 0) {
      return;
    }

    for (let step = 0; step < pendingSteps; step += 1) {
      engine.step();
    }

    handledTokens.step = commandTokens.step;
    engine.render();
  }, [commandTokens.step]);

  return canvasRef;
}

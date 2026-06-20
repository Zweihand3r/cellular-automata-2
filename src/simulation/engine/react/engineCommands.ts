import type { EngineControlsSnapshot, EngineRef, MutableValueRef } from './engineHookTypes';

const BURST_STEPS_PER_FRAME = 20;

export type RunBurstCommandOptions = {
  engineRef: EngineRef;
  controlsRef: MutableValueRef<EngineControlsSnapshot>;
  burstStepsRef: MutableValueRef<number>;
  burstFrameRef: MutableValueRef<number | null>;
};

export function runBurstCommand({
  engineRef,
  controlsRef,
  burstStepsRef,
  burstFrameRef,
}: RunBurstCommandOptions) {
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
}

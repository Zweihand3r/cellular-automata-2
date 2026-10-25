const DEFAULT_BURST_STEPS_PER_FRAME = 20;

type MutableValueRef<T> = {
  current: T;
};

type BurstStepper = {
  step: () => void;
  stepForAnimationFrame?: () => void;
};

export function runBurstCommand<TEngine extends BurstStepper>({
  burstFrameRef,
  burstStepsRef,
  controlsRef,
  engineRef,
  stepsPerFrame = DEFAULT_BURST_STEPS_PER_FRAME,
}: {
  burstFrameRef: MutableValueRef<number | null>;
  burstStepsRef: MutableValueRef<number>;
  controlsRef: MutableValueRef<{ isPlaying: boolean }>;
  engineRef: MutableValueRef<TEngine | null>;
  stepsPerFrame?: number;
}) {
  if (burstFrameRef.current !== null) {
    cancelAnimationFrame(burstFrameRef.current);
  }

  let remainingSteps = burstStepsRef.current;
  const safeStepsPerFrame = Math.max(1, Math.floor(stepsPerFrame));

  const runBurstChunk = () => {
    const engine = engineRef.current;

    if (!engine || controlsRef.current.isPlaying) {
      burstFrameRef.current = null;
      return;
    }

    const stepsThisFrame = Math.min(
      safeStepsPerFrame,
      remainingSteps,
    );

    for (let step = 0; step < stepsThisFrame; step += 1) {
      if (engine.stepForAnimationFrame) {
        engine.stepForAnimationFrame();
      } else {
        engine.step();
      }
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

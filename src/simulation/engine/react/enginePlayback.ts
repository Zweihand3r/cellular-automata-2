import { MAX_FRAME_DELTA_MS, MAX_STEPS_PER_FRAME } from '../../../constants/defaults';
import type { AutomataEngine } from '../AutomataEngine';
import type { EngineControlsSnapshot, MutableValueRef } from './engineHookTypes';

export type StartEnginePlaybackLoopOptions = {
  engine: AutomataEngine;
  frameRef: MutableValueRef<number | null>;
  controlsRef: MutableValueRef<EngineControlsSnapshot>;
  applyContinuousBrush: () => boolean;
};

export function startEnginePlaybackLoop({
  engine,
  frameRef,
  controlsRef,
  applyContinuousBrush,
}: StartEnginePlaybackLoopOptions) {
  let lastTime = performance.now();
  let elapsed = 0;

  const tick = (time: number) => {
    const { isPlaying: playing, speed: stepsPerSecond } = controlsRef.current;
    const stepDuration = 1000 / stepsPerSecond;
    const delta = time - lastTime;
    let automataFrameRendered = false;
    lastTime = time;

    if (playing) {
      elapsed = delta > MAX_FRAME_DELTA_MS ? 0 : elapsed + delta;
      let steps = 0;

      while (elapsed >= stepDuration && steps < MAX_STEPS_PER_FRAME) {
        engine.step();
        automataFrameRendered = true;
        elapsed -= stepDuration;
        steps += 1;
      }
    } else {
      elapsed = 0;
    }

    automataFrameRendered = applyContinuousBrush() || automataFrameRendered;
    engine.renderViewAnimationFrame(
      automataFrameRendered,
      Math.max(0, Math.min(delta, MAX_FRAME_DELTA_MS)) / 1000,
    );
    frameRef.current = requestAnimationFrame(tick);
  };

  const resetTiming = () => {
    lastTime = performance.now();
    elapsed = 0;
  };

  document.addEventListener('visibilitychange', resetTiming);
  window.addEventListener('focus', resetTiming);
  frameRef.current = requestAnimationFrame(tick);

  return () => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    document.removeEventListener('visibilitychange', resetTiming);
    window.removeEventListener('focus', resetTiming);
  };
}

import {
  MAX_FRAME_DELTA_MS,
  MAX_STEPS_PER_FRAME,
} from '../../../../constants/defaults';
import type { VolumeAutomataEngine } from '../VolumeAutomataEngine';
import type { VolumePlaybackSettings } from '../volumeEngineTypes';

type MutableRef<T> = {
  current: T;
};

export function startVolumeEnginePlaybackLoop({
  controlsRef,
  engine,
  frameRef,
}: {
  controlsRef: MutableRef<VolumePlaybackSettings>;
  engine: VolumeAutomataEngine;
  frameRef: MutableRef<number | null>;
}) {
  let lastTime = performance.now();
  let elapsed = 0;

  const tick = (time: number) => {
    const { isPlaying, speed } = controlsRef.current;
    const stepDuration = 1000 / speed;
    const delta = time - lastTime;
    lastTime = time;

    if (isPlaying) {
      elapsed = delta > MAX_FRAME_DELTA_MS ? 0 : elapsed + delta;
      let stepCount = 0;

      while (
        elapsed >= stepDuration &&
        stepCount < MAX_STEPS_PER_FRAME
      ) {
        engine.step();
        elapsed -= stepDuration;
        stepCount += 1;
      }
    } else {
      elapsed = 0;
    }

    engine.updateCamera(delta / 1000);
    engine.render();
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

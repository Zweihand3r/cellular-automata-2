import { useEffect, useState } from "react";
import { useUiStore } from "../state/useUiStore";
import './FpsCounter.css';

const SAMPLE_INTERVAL_MS = 500;

export function FpsCounter() {
  const isVisible = useUiStore((state) => state.isFpsCounterVisible);
  const [fps, setFps] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    let frameId = 0;
    let frames = 0;
    let sampleStartedAt = performance.now();

    const sample = (time: number) => {
      frames += 1;

      const elapsed = time - sampleStartedAt;

      if (elapsed >= SAMPLE_INTERVAL_MS) {
        setFps(Math.round((frames * 1000) / elapsed));
        frames = 0;
        sampleStartedAt = time;
      }

      frameId = requestAnimationFrame(sample);
    };

    frameId = requestAnimationFrame(sample);

    return () => {
      setFps(0);
      cancelAnimationFrame(frameId);
    };
  }, [isVisible]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fps-counter" aria-live="off">
      {fps} FPS
    </div>
  );
}

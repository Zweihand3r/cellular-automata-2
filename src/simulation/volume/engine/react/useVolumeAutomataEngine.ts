import { useEffect, useRef, type RefObject } from 'react';
import { VolumeAutomataEngine } from '../VolumeAutomataEngine';
import type { VolumePreviewSettings } from '../volumeEngineTypes';

export function useVolumeAutomataEngine(
  settings: VolumePreviewSettings,
  cameraResetToken: number,
): RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<VolumeAutomataEngine | null>(null);
  const frameRef = useRef<number | null>(null);
  const initialSettingsRef = useRef(settings);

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

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      engine.resize(width, height);
    });
    resizeObserver.observe(canvas);

    const renderFrame = () => {
      engine.render();
      frameRef.current = requestAnimationFrame(renderFrame);
    };
    frameRef.current = requestAnimationFrame(renderFrame);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }

      resizeObserver.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setPreviewSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (cameraResetToken > 0) {
      engineRef.current?.resetCamera();
    }
  }, [cameraResetToken]);

  return canvasRef;
}
